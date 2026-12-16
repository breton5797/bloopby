// Loaded only by onestore/index.html (ONE store Web product). ONE store's run-URL check looks for this SDK in the page.
import { createSDK } from 'https://h5sdk.onestore.net/lib/v1.2.0/onestore-h5-sdk.min.js';
import { attach } from './core.js';

attach(createSDK());
