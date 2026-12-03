import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import * as firebaseAuth from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import { iniciarInterface } from './ui.js';

await iniciarInterface({ firebase: { initializeApp, ...firebaseAuth } });
