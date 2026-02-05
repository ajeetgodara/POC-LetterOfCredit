/**
 * Permission Helper - Centralized permission checking logic
 * Ensures UI respects chaincode business rules
 */

import { validateStateTransition, getAllowedActions } from './locStateMachine';

/**
 * Check if user can perform a specific LOC action
 */
export function canPerformLOCAction(loc, user, action) {
    if (!loc || !user) {
        return {
            allowed: false,
            reason: 'Missing LOC or user data'
        };
    }

    const validation = validateStateTransition(
        loc.status,
        action,
        user.role,
        loc,
        user
    );

    return {
        allowed: validation.valid,
        reason: validation.errors.join('. '),
        nextStatus: validation.nextStatus
    };
}

/**
 * Get all actions available to user for a given LOC
 */
export function getAvailableActions(loc, user) {
    if (!loc || !user) return [];

    const allowedActions = getAllowedActions(loc.status);
    const available = [];

    for (const [action, config] of Object.entries(allowedActions)) {
        const permission = canPerformLOCAction(loc, user, action);
        if (permission.allowed) {
            available.push({
                action,
                description: config.description,
                requiresField: config.requiresField
            });
        }
    }

    return available;
}

/**
 * Check if user can approve fund requests
 */
export function canApproveFundRequest(fundRequest, user) {
    if (!fundRequest || !user) {
        return {
            allowed: false,
            reason: 'Missing fund request or user data'
        };
    }

    // Only IssuerBank can approve
    if (user.role !== 'IssuerBank') {
        return {
            allowed: false,
            reason: 'Only Issuer Banks can approve fund requests'
        };
    }

    // Must be assigned to this bank
    if (fundRequest.issuerBank !== user.userID) {
        return {
            allowed: false,
            reason: 'This fund request is assigned to a different bank'
        };
    }

    // Must be in Pending status
    if (fundRequest.status !== 'Pending') {
        return {
            allowed: false,
            reason: `Cannot approve request with status: ${fundRequest.status}`
        };
    }

    return {
        allowed: true,
        reason: null
    };
}

/**
 * Check if user can request funds
 */
export function canRequestFunds(user) {
    if (!user) {
        return {
            allowed: false,
            reason: 'User not logged in'
        };
    }

    if (user.role !== 'Buyer') {
        return {
            allowed: false,
            reason: 'Only Buyers can request funds'
        };
    }

    if (!user.issuerBank) {
        return {
            allowed: false,
            reason: 'No Issuer Bank assigned to your account'
        };
    }

    return {
        allowed: true,
        reason: null
    };
}

/**
 * Check if user can request LOC
 */
export function canRequestLOC(user, account) {
    if (!user) {
        return {
            allowed: false,
            reason: 'User not logged in'
        };
    }

    if (user.role !== 'Buyer') {
        return {
            allowed: false,
            reason: 'Only Buyers can request LOCs'
        };
    }

    if (!user.issuerBank) {
        return {
            allowed: false,
            reason: 'No Issuer Bank assigned to your account'
        };
    }

    // Optional: Check if buyer has sufficient funds
    // This is enforced by chaincode, but we can show a warning
    if (account && account.availableFunds <= 0) {
        return {
            allowed: true, // Still allowed, but show warning
            reason: null,
            warning: 'Your available funds are low. LOC issuance may fail.'
        };
    }

    return {
        allowed: true,
        reason: null
    };
}

/**
 * Check if user can view a specific LOC
 */
export function canViewLOC(loc, user) {
    if (!loc || !user) {
        return {
            allowed: false,
            reason: 'Missing LOC or user data'
        };
    }

    // Users can view LOCs they're involved in
    const isParticipant =
        loc.buyerId === user.userID ||
        loc.sellerId === user.userID ||
        loc.issuerBank === user.userID ||
        loc.verifierBank === user.userID;

    if (!isParticipant) {
        return {
            allowed: false,
            reason: 'You are not a participant in this LOC'
        };
    }

    return {
        allowed: true,
        reason: null
    };
}

/**
 * Get role-specific dashboard permissions
 */
export function getDashboardPermissions(user) {
    if (!user) return {};

    const permissions = {
        canRequestFunds: false,
        canRequestLOC: false,
        canApproveFunds: false,
        canIssueLOC: false,
        canVerifyLOC: false,
        canAcceptLOC: false,
        canSubmitDocuments: false,
        canViewFundRequests: false,
        canViewLOCs: true // All users can view their LOCs
    };

    switch (user.role) {
        case 'Buyer':
            permissions.canRequestFunds = true;
            permissions.canRequestLOC = true;
            permissions.canViewFundRequests = true;
            break;

        case 'Seller':
            permissions.canAcceptLOC = true;
            permissions.canSubmitDocuments = true;
            break;

        case 'IssuerBank':
            permissions.canApproveFunds = true;
            permissions.canIssueLOC = true;
            permissions.canViewFundRequests = true;
            break;

        case 'VerifierBank':
            permissions.canVerifyLOC = true;
            break;

        default:
            break;
    }

    return permissions;
}

/**
 * Validate form data before submission
 */
export function validateLOCRequest(formData, user) {
    const errors = [];

    if (!formData.locID || formData.locID.trim() === '') {
        errors.push('LOC ID is required');
    }

    if (!formData.sellerID || formData.sellerID.trim() === '') {
        errors.push('Seller ID is required');
    }

    if (!formData.amount || formData.amount <= 0) {
        errors.push('Amount must be greater than 0');
    }

    if (!formData.currency || formData.currency.trim() === '') {
        errors.push('Currency is required');
    }

    if (!formData.requiredDocs || formData.requiredDocs.length === 0) {
        errors.push('At least one required document must be specified');
    }

    // Issuer bank should be auto-assigned from user profile
    if (!user.issuerBank) {
        errors.push('No Issuer Bank assigned to your account');
    }

    return {
        valid: errors.length === 0,
        errors
    };
}

/**
 * Validate fund request before submission
 */
export function validateFundRequest(amount, user) {
    const errors = [];

    if (!amount || amount <= 0) {
        errors.push('Amount must be greater than 0');
    }

    if (!user.issuerBank) {
        errors.push('No Issuer Bank assigned to your account');
    }

    return {
        valid: errors.length === 0,
        errors
    };
}
