# Studio demo (studio dashboard and client gallery)

    npm install
    npm run dev

Frontend only. Data lives in this browser (localStorage + IndexedDB).
Studio login: demo@studio.com / studio123. Client login: ARUN-PRIYA / 1234.

Demo photos are created automatically for every event (no selections, no voice notes). To start fresh any time, use "Reset demo data" under the login card.
Client gallery: each photo can have a voice note; use the bin icon beside it to delete it (or Re-record).

Creating an event in Events > New event generates the client's event code and PIN.
That client can sign in straight away from the Client tab (same browser in this demo).

Styles: studio.css (dashboard), client.css (client gallery), arbor.css + LoginPanel.jsx (login page).
