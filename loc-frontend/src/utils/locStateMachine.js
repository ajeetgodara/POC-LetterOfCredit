/**
 * LOC State Machine - Defines valid status transitions and allowed actions
 * This must match the chaincode business logic exactly
 */

export const LOC_STATUSES = {
    REQUESTED: 'Requested',
    ISSUED: 'Issued',
    VERIFIED: 'Verified',
    ACCEPTED: 'Accepted',
    DOCUMENTS_SUBMITTED: 'DocumentsSubmitted',
    DOCS_PRECHECKED: 'Docs_Prechecked',
    DOCS_VERIFIED: 'Docs_Verified',
    PAID: 'Paid',
    COMPLETED: 'Completed',
    DOCS_REJECTED: 'Docs_Rejected'
};

export const FUND_REQUEST_STATUSES = {
    PENDING: 'Pending',
    APPROVED: 'Approved',
    REJECTED: 'Rejected'
};

/**
 * Define allowed actions per LOC status
 * Format: { status: { action: { role: string, validator: function } } }
 */
export const LOC_STATE_MACHINE = {
    [LOC_STATUSES.REQUESTED]: {
        issueLOC: {
            allowedRole: 'IssuerBank',
            description: 'Issue LOC and assign verifier bank',
            requiresField: 'verifierBank',
            nextStatus: LOC_STATUSES.ISSUED
        }
    },
    [LOC_STATUSES.ISSUED]: {
        verifyLOC: {
            allowedRole: 'VerifierBank',
            description: 'Verify LOC authenticity',
            nextStatus: LOC_STATUSES.VERIFIED
        }
    },
    [LOC_STATUSES.VERIFIED]: {
        acceptLOC: {
            allowedRole: 'Seller',
            description: 'Accept LOC terms',
            nextStatus: LOC_STATUSES.ACCEPTED
        }
    },
    [LOC_STATUSES.ACCEPTED]: {
        submitDocuments: {
            allowedRole: 'Seller',
            description: 'Submit required documents',
            requiresField: 'documents',
            nextStatus: LOC_STATUSES.DOCUMENTS_SUBMITTED
        }
    },
    [LOC_STATUSES.DOCUMENTS_SUBMITTED]: {
        precheckDocuments: {
            allowedRole: 'VerifierBank',
            description: 'Pre-check submitted documents',
            nextStatus: LOC_STATUSES.DOCS_PRECHECKED
        },
        rejectDocuments: {
            allowedRole: 'VerifierBank',
            description: 'Reject documents with reason',
            requiresField: 'reason',
            nextStatus: LOC_STATUSES.DOCS_REJECTED
        }
    },
    [LOC_STATUSES.DOCS_PRECHECKED]: {
        verifyDocuments: {
            allowedRole: 'IssuerBank',
            description: 'Final document verification',
            nextStatus: LOC_STATUSES.DOCS_VERIFIED
        }
    },
    [LOC_STATUSES.DOCS_VERIFIED]: {
        paySeller: {
            allowedRole: 'IssuerBank',
            description: 'Release payment to seller',
            nextStatus: LOC_STATUSES.PAID
        }
    },
    [LOC_STATUSES.PAID]: {
        completeLOC: {
            allowedRole: 'Seller',
            description: 'Finalize and close LOC',
            nextStatus: LOC_STATUSES.COMPLETED
        }
    },
    [LOC_STATUSES.DOCS_REJECTED]: {
        submitDocuments: {
            allowedRole: 'Seller',
            description: 'Resubmit documents after rejection',
            requiresField: 'documents',
            nextStatus: LOC_STATUSES.DOCUMENTS_SUBMITTED
        }
    },
    [LOC_STATUSES.COMPLETED]: {
        // No actions allowed - terminal state
    }
};

/**
 * Get all allowed actions for a given LOC status
 */
export function getAllowedActions(status) {
    return LOC_STATE_MACHINE[status] || {};
}

/**
 * Check if an action is allowed for a given status
 */
export function isActionAllowed(status, action) {
    const allowedActions = getAllowedActions(status);
    return action in allowedActions;
}

/**
 * Get the required role for an action
 */
export function getRequiredRole(status, action) {
    const allowedActions = getAllowedActions(status);
    return allowedActions[action]?.allowedRole;
}

/**
 * Get the next status after performing an action
 */
export function getNextStatus(status, action) {
    const allowedActions = getAllowedActions(status);
    return allowedActions[action]?.nextStatus;
}

/**
 * Validate a state transition
 */
export function validateStateTransition(currentStatus, action, userRole, loc, user) {
    const errors = [];

    // Check if action is allowed for current status
    if (!isActionAllowed(currentStatus, action)) {
        errors.push(`Action '${action}' is not allowed for status '${currentStatus}'`);
        return { valid: false, errors };
    }

    const actionConfig = LOC_STATE_MACHINE[currentStatus][action];
    const requiredRole = actionConfig.allowedRole;

    // Check role permission
    if (requiredRole !== 'any' && userRole !== requiredRole) {
        errors.push(`Only ${requiredRole} can perform this action`);
    }

    // Check user ID matching for specific roles
    if (userRole === 'IssuerBank' && loc.issuerBank !== user.userID) {
        errors.push('Only the assigned Issuer Bank can perform this action');
    }

    if (userRole === 'VerifierBank' && loc.verifierBank !== user.userID) {
        errors.push('Only the assigned Verifier Bank can perform this action');
    }

    if (userRole === 'Seller' && loc.sellerId !== user.userID) {
        errors.push('Only the assigned Seller can perform this action');
    }

    if (userRole === 'Buyer' && loc.buyerId !== user.userID) {
        errors.push('Only the Buyer can perform this action');
    }

    return {
        valid: errors.length === 0,
        errors,
        nextStatus: actionConfig.nextStatus
    };
}

/**
 * Get user-friendly status display name
 */
export function getStatusDisplayName(status) {
    const displayNames = {
        [LOC_STATUSES.REQUESTED]: 'Requested',
        [LOC_STATUSES.ISSUED]: 'Issued',
        [LOC_STATUSES.VERIFIED]: 'Verified',
        [LOC_STATUSES.ACCEPTED]: 'Accepted',
        [LOC_STATUSES.DOCUMENTS_SUBMITTED]: 'Documents Submitted',
        [LOC_STATUSES.DOCS_PRECHECKED]: 'Documents Pre-checked',
        [LOC_STATUSES.DOCS_VERIFIED]: 'Documents Verified',
        [LOC_STATUSES.PAID]: 'Payment Released',
        [LOC_STATUSES.COMPLETED]: 'Completed',
        [LOC_STATUSES.DOCS_REJECTED]: 'Documents Rejected'
    };
    return displayNames[status] || status;
}

/**
 * Get status color for UI display
 */
export function getStatusColor(status) {
    const colors = {
        [LOC_STATUSES.REQUESTED]: 'yellow',
        [LOC_STATUSES.ISSUED]: 'blue',
        [LOC_STATUSES.VERIFIED]: 'purple',
        [LOC_STATUSES.ACCEPTED]: 'indigo',
        [LOC_STATUSES.DOCUMENTS_SUBMITTED]: 'orange',
        [LOC_STATUSES.DOCS_PRECHECKED]: 'sky',
        [LOC_STATUSES.DOCS_VERIFIED]: 'emerald',
        [LOC_STATUSES.PAID]: 'green',
        [LOC_STATUSES.COMPLETED]: 'slate',
        [LOC_STATUSES.DOCS_REJECTED]: 'red'
    };
    return colors[status] || 'gray';
}
