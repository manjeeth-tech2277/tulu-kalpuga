// Settings of the Firebase project that holds the accounts and the leaderboard. They are not secret: every Firebase website
// sends them to the browser, and the rules in database.rules.json protect the data. Never put a service account key here.
const FIREBASE = {
  apiKey: 'AIzaSyDTarqjKnl_7P4ln71FfiUYqVSXQ52g4lo',
  authDomain: 'tulu-kalpuga-fc1c1.firebaseapp.com',
  databaseURL: 'https://tulu-kalpuga-fc1c1-default-rtdb.asia-southeast1.firebasedatabase.app',
  projectId: 'tulu-kalpuga-fc1c1',
  appId: '1:941440120921:web:cd1f1b3c2bbb6900e35948',
  google: true // lets people add a Google account, as a way back in after a forgotten password
};
