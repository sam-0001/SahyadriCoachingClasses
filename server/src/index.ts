import mongoose from 'mongoose';
import { app } from './app.js';
import { env } from './config.js';

await mongoose.connect(env.mongo);
await Promise.all(Object.values(mongoose.models).map((m) => m.init()));
app.listen(env.port, () => console.log(`Sahyadri server on port ${env.port}`));
