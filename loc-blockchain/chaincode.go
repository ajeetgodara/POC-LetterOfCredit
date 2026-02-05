package main

import (
	"encoding/json"
	"fmt"
	"strconv"
	"strings"
	"time"

	"github.com/golang/protobuf/ptypes"
	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

type SmartContract struct {
	contractapi.Contract
}

type User struct {
	UserID     string `json:"userId"`
	Name       string `json:"name"`
	Role       string `json:"role"`
	IssuerBank string `json:"issuerBank"`
}

type BankAccount struct {
	UserID         string `json:"userId"`
	AvailableFunds int    `json:"availableFunds"`
	LockedFunds    int    `json:"lockedFunds"`
	CreditLimit    int    `json:"creditLimit"`
}

type FundRequest struct {
	RequestID  string `json:"requestId"`
	BuyerID    string `json:"buyerId"`
	Amount     int    `json:"amount"`
	IssuerBank string `json:"issuerBank"`
	Status     string `json:"status"` // Pending, Approved, Rejected
	CreatedAt  string `json:"createdAt"`
}

type LOC struct {
	LOCID        string   `json:"locId"`
	BuyerID      string   `json:"buyerId"`
	SellerID     string   `json:"sellerId"`
	Amount       int      `json:"amount"`
	IssuerBank   string   `json:"issuerBank"`
	VerifierBank string   `json:"verifierBank"`
	RequiredDocs []string `json:"requiredDocs"`
	Documents    []string `json:"documents"`
	Currency     string   `json:"currency"`
	Status       string   `json:"status"`
	RejectReason string   `json:"rejectReason"`
	CreatedAt    string   `json:"createdAt"`
	UpdatedAt    string   `json:"updatedAt"`
}

func getTxTime(ctx contractapi.TransactionContextInterface) (string, error) {
	txTimestamp, err := ctx.GetStub().GetTxTimestamp()
	if err != nil {
		return "", err
	}
	t, err := ptypes.Timestamp(txTimestamp)
	if err != nil {
		return "", err
	}
	return t.Format(time.RFC3339), nil
}

// Helpers
func (s *SmartContract) GetUser(ctx contractapi.TransactionContextInterface, userID string) (*User, error) {
	userJSON, err := ctx.GetStub().GetState("User_" + userID)
	if err != nil || userJSON == nil {
		return nil, fmt.Errorf("user not found: %s", userID)
	}
	var user User
	json.Unmarshal(userJSON, &user)
	return &user, nil
}

func (s *SmartContract) GetBankAccount(ctx contractapi.TransactionContextInterface, userID string) (*BankAccount, error) {
	accJSON, err := ctx.GetStub().GetState("Account_" + userID)
	if err != nil || accJSON == nil {
		return nil, fmt.Errorf("account not found: %s", userID)
	}
	var account BankAccount
	json.Unmarshal(accJSON, &account)
	return &account, nil
}

func (s *SmartContract) GetLOC(ctx contractapi.TransactionContextInterface, locID string) (*LOC, error) {
	locJSON, err := ctx.GetStub().GetState("LOC_" + locID)
	if err != nil || locJSON == nil {
		return nil, fmt.Errorf("LOC not found: %s", locID)
	}
	var loc LOC
	json.Unmarshal(locJSON, &loc)
	return &loc, nil
}

func (s *SmartContract) LOCExists(ctx contractapi.TransactionContextInterface, locID string) error {
	existing, _ := ctx.GetStub().GetState("LOC_" + locID)
	if existing != nil {
		return fmt.Errorf("LOC already exists")
	}
	return nil
}

// User Management
// Helper to get next ID
func (s *SmartContract) getNextID(ctx contractapi.TransactionContextInterface, role string) (string, error) {
	prefixMap := map[string]string{
		"Buyer":        "B",
		"Seller":       "S",
		"IssuerBank":   "I",
		"VerifierBank": "V",
	}
	prefix, ok := prefixMap[role]
	if !ok {
		prefix = "U" // Default for unknown roles
	}

	counterKey := "COUNTER_" + role
	counterBytes, _ := ctx.GetStub().GetState(counterKey)
	var counter int
	if counterBytes == nil {
		counter = 0
	} else {
		counter, _ = strconv.Atoi(string(counterBytes))
	}

	counter++
	ctx.GetStub().PutState(counterKey, []byte(strconv.Itoa(counter)))

	return fmt.Sprintf("%s%d", prefix, counter), nil
}

// User Management
func (s *SmartContract) RegisterUser(ctx contractapi.TransactionContextInterface, name, role, issuerBank string) (string, error) {
	// Auto-generate User ID
	userID, err := s.getNextID(ctx, role)
	if err != nil {
		return "", err
	}

	existing, _ := ctx.GetStub().GetState("User_" + userID)
	if existing != nil {
		return "", fmt.Errorf("user already exists (collision)")
	}
	user := User{
		UserID:     userID,
		Name:       name,
		Role:       role,
		IssuerBank: issuerBank,
	}
	userJSON, _ := json.Marshal(user)
	ctx.GetStub().PutState("User_"+userID, userJSON)

	// Create account ONLY for Buyer or Seller
	if role == "Buyer" || role == "Seller" {

		account := BankAccount{
			UserID:         userID,
			AvailableFunds: 0,
			LockedFunds:    0,
			CreditLimit:    0,
		}
		accountJSON, _ := json.Marshal(account)
		err = ctx.GetStub().PutState("Account_"+userID, accountJSON)
		if err != nil {
			return "", err
		}
	}
	return userID, nil
}

// Add Funds Flow
func (s *SmartContract) AddFunds(ctx contractapi.TransactionContextInterface, buyerID string, amount int) (string, error) {
	buyer, err := s.GetUser(ctx, buyerID)
	if err != nil || buyer.Role != "Buyer" {
		return "", fmt.Errorf("only Buyer can request adding funds")
	}
	if buyer.Role != "Buyer" {
		return "", fmt.Errorf("only Buyer can request adding funds")
	}

	if amount <= 0 {
		return "", fmt.Errorf("amount must be positive")
	}

	txTime, _ := getTxTime(ctx)
	requestID := fmt.Sprintf("REQ_%s_%s", buyerID, ctx.GetStub().GetTxID())

	request := FundRequest{
		RequestID:  requestID,
		BuyerID:    buyerID,
		IssuerBank: buyer.IssuerBank,
		Amount:     amount,
		Status:     "Pending",
		CreatedAt:  txTime,
	}

	reqJSON, _ := json.Marshal(request)
	ctx.GetStub().PutState("FundReq_"+requestID, reqJSON)
	return requestID, nil
}

func (s *SmartContract) ApproveAddFunds(ctx contractapi.TransactionContextInterface, callerID, requestID string) error {
	caller, err := s.GetUser(ctx, callerID)
	if err != nil || caller.Role != "IssuerBank" {
		return fmt.Errorf("only Issuer Bank can approve fund requests")
	}

	reqJSON, err := ctx.GetStub().GetState("FundReq_" + requestID)
	if err != nil || reqJSON == nil {
		return fmt.Errorf("request not found")
	}

	var request FundRequest
	json.Unmarshal(reqJSON, &request)

	// only assigned bank approves

	if request.IssuerBank != callerID {
		return fmt.Errorf("this request does not belong to your bank")
	}

	if request.Status != "Pending" {
		return fmt.Errorf("request is already %s", request.Status)
	}

	account, _ := s.GetBankAccount(ctx, request.BuyerID)
	account.AvailableFunds += request.Amount
	accJSON, _ := json.Marshal(account)
	ctx.GetStub().PutState("Account_"+request.BuyerID, accJSON)

	request.Status = "Approved"
	reqUpdatedJSON, _ := json.Marshal(request)
	return ctx.GetStub().PutState("FundReq_"+requestID, reqUpdatedJSON)
}

func (s *SmartContract) GetAllFundRequests(ctx contractapi.TransactionContextInterface) ([]FundRequest, error) {
	resultsIterator, err := ctx.GetStub().GetStateByRange("FundReq_", "FundReq_z")
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var requests []FundRequest
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}
		var request FundRequest
		json.Unmarshal(queryResponse.Value, &request)
		requests = append(requests, request)
	}
	return requests, nil
}

func (s *SmartContract) RequestLOC(ctx contractapi.TransactionContextInterface, buyerID, sellerID, currency, issuerBank string, requiredDocs []string, amount int) (string, error) {
	buyer, err := s.GetUser(ctx, buyerID)
	if err != nil || buyer.Role != "Buyer" {
		return "", fmt.Errorf("only Buyer can request LC")
	}
	if buyer.UserID != buyerID {
		return "", fmt.Errorf("mismatched identity: caller is not the specified Buyer")
	}
	if len(requiredDocs) == 0 {
		return "", fmt.Errorf("must define at least one required document")
	}

	// Auto-generate Request ID
	txID := ctx.GetStub().GetTxID()
	reqID := fmt.Sprintf("REQ-%s", txID[:8]) // :8 is for first 8 characters

	if err := s.LOCExists(ctx, reqID); err != nil {
		return "", fmt.Errorf("request ID collision (extremely rare)")
	}

	loc := LOC{
		LOCID:        reqID,
		BuyerID:      buyerID,
		SellerID:     sellerID,
		IssuerBank:   issuerBank,
		RequiredDocs: requiredDocs,
		Amount:       amount,
		Currency:     currency,
		Status:       "Requested",
		CreatedAt:    func() string { t, _ := getTxTime(ctx); return t }(),
		Documents:    []string{},
	}
	locJSON, _ := json.Marshal(loc)
	err = ctx.GetStub().PutState("LOC_"+reqID, locJSON)
	return reqID, err
}

// Issue & Lock
// IssueLOC now takes the requestID and returns the new Official LOC ID
func (s *SmartContract) IssueLOC(ctx contractapi.TransactionContextInterface, callerID, requestID, verifierBank string) (string, error) {
	caller, err := s.GetUser(ctx, callerID)
	if err != nil || caller.Role != "IssuerBank" {
		return "", fmt.Errorf("only Issuer Bank can issue LC")
	}
	loc, err := s.GetLOC(ctx, requestID)
	if err != nil {
		return "", err
	}
	if loc.IssuerBank != callerID {
		return "", fmt.Errorf("this LOC is not assigned to you")
	}
	if loc.Status != "Requested" {
		return "", fmt.Errorf("invalid status: %s (expected Requested)", loc.Status)
	}

	account, err := s.GetBankAccount(ctx, loc.BuyerID)
	if err != nil {
		return "", err
	}
	totalCap := account.AvailableFunds + account.CreditLimit
	if loc.Amount > totalCap {
		return "", fmt.Errorf("insufficient funds/credit: needed %d, cap %d", loc.Amount, totalCap)
	}

	// Lock funds
	account.AvailableFunds -= loc.Amount
	account.LockedFunds += loc.Amount
	accJSON, _ := json.Marshal(account)
	ctx.GetStub().PutState("Account_"+loc.BuyerID, accJSON)

	// Auto-generate Official LOC ID
	txID := ctx.GetStub().GetTxID()
	// Format: LC-202Xs-XXXX (using last digit of year maybe? simple approach: LC-TxID)
	// Better: LC-YYYY-SUFFIX
	timestamp, _ := getTxTime(ctx) // e.g. 2026-01-28T...
	year := timestamp[:4]
	officialLOCID := fmt.Sprintf("LC-%s-%s", year, txID[:6])

	// Create new LOC entry
	loc.LOCID = officialLOCID
	loc.Status = "Issued"
	// Assign Verifier Bank
	loc.VerifierBank = verifierBank
	loc.UpdatedAt, _ = getTxTime(ctx)

	newLocJSON, _ := json.Marshal(loc)

	// Save new Official LOC
	err = ctx.GetStub().PutState("LOC_"+officialLOCID, newLocJSON)
	if err != nil {
		return "", err
	}

	// Delete the old Request LOC
	err = ctx.GetStub().DelState("LOC_" + requestID)

	return officialLOCID, err
}

// Verify Authenticity
func (s *SmartContract) VerifyLOC(ctx contractapi.TransactionContextInterface, callerID, locID string) error {
	caller, err := s.GetUser(ctx, callerID)
	if err != nil || caller.Role != "VerifierBank" {
		return fmt.Errorf("only Verifier Bank can verify LOC authenticity")
	}
	loc, _ := s.GetLOC(ctx, locID)
	if loc.VerifierBank != callerID {
		return fmt.Errorf("LOC is not assigned to you")
	}
	if loc.Status != "Issued" {
		return fmt.Errorf("invalid status: %s (expected Issued)", loc.Status)
	}

	loc.Status = "Verified"
	loc.UpdatedAt, _ = getTxTime(ctx)
	locJSON, _ := json.Marshal(loc)
	return ctx.GetStub().PutState("LOC_"+locID, locJSON)
}

// Seller Accepts
func (s *SmartContract) AcceptLOC(ctx contractapi.TransactionContextInterface, callerID, locID string) error {
	caller, err := s.GetUser(ctx, callerID)
	if err != nil || caller.Role != "Seller" {
		return fmt.Errorf("only Seller can accept LC")
	}
	loc, _ := s.GetLOC(ctx, locID)
	if loc.SellerID != callerID {
		return fmt.Errorf("this LC is not for you")
	}
	if loc.Status != "Verified" {
		return fmt.Errorf("invalid status: %s (expected Verified)", loc.Status)
	}

	loc.Status = "Accepted"
	loc.UpdatedAt, _ = getTxTime(ctx)
	locJSON, _ := json.Marshal(loc)
	return ctx.GetStub().PutState("LOC_"+locID, locJSON)
}

// Submit Documents
func (s *SmartContract) SubmitDocuments(ctx contractapi.TransactionContextInterface, callerID, locID string, documents []string) error {
	caller, err := s.GetUser(ctx, callerID)
	if err != nil || caller.Role != "Seller" {
		return fmt.Errorf("only Seller can submit docs")
	}
	loc, _ := s.GetLOC(ctx, locID)
	if loc.SellerID != callerID {
		return fmt.Errorf("identity mismatch")
	}
	if loc.Status != "Accepted" && loc.Status != "Docs_Rejected" {
		return fmt.Errorf("invalid status: %s (expected Accepted or Docs_Rejected)", loc.Status)
	}

	if len(documents) == 0 {
		return fmt.Errorf("no documents submitted")
	}

	// Prefix Matching (e.g. "Invoice.pdf" matches "Invoice")
	for _, req := range loc.RequiredDocs {
		found := false
		for _, doc := range documents {
			// Check if document name starts with the required name
			if strings.HasPrefix(doc, req) {
				found = true
				break
			}
		}
		if !found {
			return fmt.Errorf("missing required document: %s (uploaded file must start with this name)", req)
		}
	}

	loc.Documents = documents
	loc.Status = "DocumentsSubmitted"
	loc.RejectReason = ""
	loc.UpdatedAt, _ = getTxTime(ctx)
	locJSON, _ := json.Marshal(loc)
	return ctx.GetStub().PutState("LOC_"+locID, locJSON)
}

func (s *SmartContract) VerifyDocuments(ctx contractapi.TransactionContextInterface, callerID, locID string) error {

	caller, err := s.GetUser(ctx, callerID)
	if err != nil {
		return fmt.Errorf("caller not found")
	}

	loc, err := s.GetLOC(ctx, locID)
	if err != nil {
		return fmt.Errorf("LOC not found")
	}

	// Verifier Bank does Precheck
	if caller.Role == "VerifierBank" {

		if loc.VerifierBank != callerID {
			return fmt.Errorf("identity mismatch: not assigned verifier bank")
		}

		if loc.Status != "DocumentsSubmitted" {
			return fmt.Errorf("invalid status for precheck: %s", loc.Status)
		}

		loc.Status = "Docs_Prechecked"
	} else if caller.Role == "IssuerBank" {

		if loc.IssuerBank != callerID {
			return fmt.Errorf("identity mismatch: not assigned issuer bank")
		}

		if loc.Status != "Docs_Prechecked" {
			return fmt.Errorf("invalid status for final verification: %s", loc.Status)
		}

		loc.Status = "Docs_Verified"
	} else {
		return fmt.Errorf("only VerifierBank or IssuerBank can verify documents")
	}

	loc.UpdatedAt, _ = getTxTime(ctx)

	locJSON, _ := json.Marshal(loc)
	return ctx.GetStub().PutState("LOC_"+locID, locJSON)
}

// Payment
func (s *SmartContract) PaySeller(ctx contractapi.TransactionContextInterface, callerID, locID string) error {
	caller, err := s.GetUser(ctx, callerID)
	if err != nil || caller.Role != "IssuerBank" {
		return fmt.Errorf("only Issuer Bank can pay")
	}
	loc, _ := s.GetLOC(ctx, locID)
	if loc.IssuerBank != callerID {
		return fmt.Errorf("identity mismatch")
	}
	if loc.Status != "Docs_Verified" {
		return fmt.Errorf("invalid status: %s (expected Docs_Verified)", loc.Status)
	}

	// Settlement
	buyerAcc, _ := s.GetBankAccount(ctx, loc.BuyerID)
	sellerAcc, _ := s.GetBankAccount(ctx, loc.SellerID)

	buyerAcc.LockedFunds -= loc.Amount
	sellerAcc.AvailableFunds += loc.Amount

	bJSON, _ := json.Marshal(buyerAcc)
	sJSON, _ := json.Marshal(sellerAcc)
	ctx.GetStub().PutState("Account_"+loc.BuyerID, bJSON)
	ctx.GetStub().PutState("Account_"+loc.SellerID, sJSON)

	loc.Status = "Paid"
	loc.UpdatedAt, _ = getTxTime(ctx)
	locJSON, _ := json.Marshal(loc)
	return ctx.GetStub().PutState("LOC_"+locID, locJSON)
}

// Step 9: Close
func (s *SmartContract) CompleteLOC(ctx contractapi.TransactionContextInterface, callerID, locID string) error {
	caller, err := s.GetUser(ctx, callerID)
	if err != nil || caller.Role != "Seller" {
		return fmt.Errorf("only Seller can complete LOC")
	}

	loc, _ := s.GetLOC(ctx, locID)
	if loc.SellerID != callerID {
		return fmt.Errorf("this LOC is not for you")
	}
	if loc.Status != "Paid" {
		return fmt.Errorf("cannot close unpaid LOC")
	}

	loc.Status = "Completed"
	loc.UpdatedAt, _ = getTxTime(ctx)
	locJSON, _ := json.Marshal(loc)
	return ctx.GetStub().PutState("LOC_"+locID, locJSON)
}

func (s *SmartContract) GetAllLOCs(ctx contractapi.TransactionContextInterface) ([]LOC, error) {
	resultsIterator, err := ctx.GetStub().GetStateByRange("LOC_", "LOC_z")
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var locs []LOC
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}
		var loc LOC
		json.Unmarshal(queryResponse.Value, &loc)
		locs = append(locs, loc)
	}
	return locs, nil
}

func (s *SmartContract) GetLOCsByUser(ctx contractapi.TransactionContextInterface, userID, role string) ([]LOC, error) {
	allLOCs, err := s.GetAllLOCs(ctx)
	if err != nil {
		return nil, err
	}

	var filtered []LOC
	for _, loc := range allLOCs {
		switch role {
		case "Buyer":
			if loc.BuyerID == userID {
				filtered = append(filtered, loc)
			}
		case "Seller":
			if loc.SellerID == userID {
				filtered = append(filtered, loc)
			}
		case "IssuerBank":
			if loc.IssuerBank == userID {
				filtered = append(filtered, loc)
			}
		case "VerifierBank":
			if loc.VerifierBank == userID {
				filtered = append(filtered, loc)
			}
		}
	}
	return filtered, nil
}

func (s *SmartContract) RejectDocuments(ctx contractapi.TransactionContextInterface, callerID, locID, reason string) error {
	caller, err := s.GetUser(ctx, callerID)
	if err != nil || (caller.Role != "IssuerBank" && caller.Role != "VerifierBank") {
		return fmt.Errorf("only Banks can reject")
	}
	loc, _ := s.GetLOC(ctx, locID)

	if caller.Role == "VerifierBank" && loc.VerifierBank != callerID {
		return fmt.Errorf("not your LC")
	}
	if caller.Role == "IssuerBank" && loc.IssuerBank != callerID {
		return fmt.Errorf("not your LC")
	}

	loc.Status = "Docs_Rejected"
	loc.RejectReason = reason
	loc.UpdatedAt, _ = getTxTime(ctx)
	locJSON, _ := json.Marshal(loc)
	return ctx.GetStub().PutState("LOC_"+locID, locJSON)
}

func main() {
	chaincode, _ := contractapi.NewChaincode(new(SmartContract))
	chaincode.Start()
}
