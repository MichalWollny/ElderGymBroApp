import mongoose from 'mongoose';
import { createApp } from './app.js';

const app = createApp();
await mongoose.connect(process.env.mongoDBURI);

app.listen(process.env.PORT || 8000);
