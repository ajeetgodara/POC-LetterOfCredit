import React from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useToast } from '../components/Toast';

export function DebugPage() {
    const toast = useToast();
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const savedLOCs = JSON.parse(localStorage.getItem('savedLOCs') || '[]');

    const testAPI = async () => {
        try {
            const response = await fetch('http://localhost:4000/getAllFundRequests');
            const data = await response.json();
            console.log('Fund Requests:', data);
            toast.info(`Found ${data.length} fund requests. Check console for details.`, 8000);
        } catch (err) {
            console.error('API Error:', err);
            toast.error('API Error: ' + err.message);
        }
    };

    return (
        <div className="max-w-4xl mx-auto py-8 px-4 space-y-6">
            <h1 className="text-3xl font-bold">Debug Information</h1>

            <Card>
                <CardHeader>
                    <CardTitle>Current User (localStorage)</CardTitle>
                </CardHeader>
                <CardContent>
                    <pre className="bg-gray-100 p-4 rounded overflow-auto">
                        {JSON.stringify(user, null, 2)}
                    </pre>
                    <div className="mt-4 space-y-2">
                        <p><strong>UserID:</strong> {user.userID || 'Not set'}</p>
                        <p><strong>Name:</strong> {user.name || 'Not set'}</p>
                        <p><strong>Role:</strong> {user.role || 'Not set'}</p>
                        <p><strong>IssuerBank:</strong> {user.issuerBank || 'Not set'}</p>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Saved LOCs (localStorage)</CardTitle>
                </CardHeader>
                <CardContent>
                    <pre className="bg-gray-100 p-4 rounded overflow-auto">
                        {JSON.stringify(savedLOCs, null, 2)}
                    </pre>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>API Test</CardTitle>
                </CardHeader>
                <CardContent>
                    <Button onClick={testAPI}>
                        Test Fund Requests API
                    </Button>
                    <p className="mt-2 text-sm text-gray-600">
                        This will fetch all fund requests and log them to console
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Expected Data Format</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <div>
                            <h3 className="font-semibold mb-2">For IssuerBank Dashboard to work:</h3>
                            <ul className="list-disc list-inside text-sm space-y-1">
                                <li>Your user.userID must match the issuerBank field in fund requests</li>
                                <li>Example: If user.userID = "I1", fund requests should have issuerBank = "I1"</li>
                                <li>Current user.userID: <code className="bg-gray-200 px-1">{user.userID}</code></li>
                            </ul>
                        </div>
                        <div>
                            <h3 className="font-semibold mb-2">Fund Request Format:</h3>
                            <pre className="bg-gray-100 p-2 rounded text-xs overflow-auto">
                                {`{
  "requestId": "REQ_...",
  "buyerId": "B1",
  "amount": 10000,
  "issuerBank": "I1",  // Must match your userID
  "status": "Pending",
  "createdAt": "..."
}`}
                            </pre>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
