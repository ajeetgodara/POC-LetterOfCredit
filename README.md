# Letter of Credit (LOC) POC using Hyperledger Fabric

This repository contains a Proof of Concept (POC) for a Letter of Credit application built on Hyperledger Fabric. It demonstrates the interaction between a blockchain network (managing the LOC lifecycle), a backend API adaptor, and a React frontend.

## Project Structure

The project is divided into three main components:

- **`loc-blockchain/`**: Contains the Go chaincode (smart contract) that implements the business logic for the Letter of Credit.
- **`loc-backend/`**: A Node.js application using the Fabric SDK to interact with the blockchain network and expose REST APIs.
- **`loc-frontend/`**: A React application (powered by Vite) providing the user interface for different stakeholders (Buyer, Seller, Issuer Bank, etc.).

## Prerequisites

- Node.js (v14+ recommended)
- Go (v1.15+ for chaincode development)
- Docker & Docker Compose (for running the Hyperledger Fabric network)
- An active Hyperledger Fabric network (e.g., Fabric Test Network)

## Setup and Running

### 1. Blockchain (Chaincode)

This repository assumes you have a local Hyperledger Fabric network running.

1.  Navigate to `loc-blockchain/`.
2.  Package and deploy the chaincode (`chaincode.go`) to your Fabric peer(s).
3.  Approve and commit the chaincode definition to your channel.

### 2. Backend (API Adaptor)

1.  Navigate to `loc-backend/`:
    ```bash
    cd loc-backend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Configure your connection profile (`connection-org1.json`) and wallet credentials as needed to connect to your Fabric network.
4.  Start the backend server:
    ```bash
    node adaptor.js
    ```
    The server typically runs on port `3000` (or as configured).

### 3. Frontend (UI)

1.  Navigate to `loc-frontend/`:
    ```bash
    cd loc-frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
4.  Open your browser and navigate to the URL provided (usually `http://localhost:5173`).

## Features

- **User Registration**: Register users with specific roles (Buyer, Seller, Issuer, etc.).
- **LOC Lifecycle**: Request, issue, accept, and manage Letters of Credit.
- **Document Verification**: Upload and verify required trade documents.
- **Dashboard**: Role-based dashboards for different participants.

## License

[ISC](LICENSE)
