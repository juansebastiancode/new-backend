import express, { Application } from "express";
import mongoose from "mongoose";
import http from "http";
import cors from "cors";
import { config } from './config/config';
import SocketService from './services/socketService';
import userRoutes from './routes/userRoutes';
import projectRoutes from './routes/projectRoutes';
import customersRoutes from './routes/customers.routes';
import invitationsRoutes from './routes/invitations.routes';
import citasRoutes from './routes/citas.routes';
import placesRoutes from './routes/places.routes';
import agentProfileRoutes from './routes/agentProfile.routes';

const app: Application = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api', userRoutes);
app.use('/api', projectRoutes);
app.use('/api', customersRoutes);
app.use('/api', invitationsRoutes);
app.use('/api', citasRoutes);
app.use('/api', placesRoutes);
app.use('/api', agentProfileRoutes);

app.get("/", (req, res) => {
    res.send("¡Servidor funcionando correctamente!");
});

const connectDB = async () => {
    try {
        await mongoose.connect(config.mongoUrl);
        console.log("✅ Conexión exitosa a MongoDB - Base de datos: Proyecto");
    } catch (error) {
        console.error("❌ Error al conectar a MongoDB:", error);
        process.exit(1);
    }
};

const socketService = new SocketService(server);

const startServer = async () => {
    await connectDB();

    server.listen(config.port, () => {
        console.log(`✅ Servidor escuchando en http://localhost:${config.port}`);
    });
};

startServer();
