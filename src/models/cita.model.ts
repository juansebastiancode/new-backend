import mongoose, { Schema } from 'mongoose';

const citaSchema = new mongoose.Schema({
  projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
  fecha: { type: String, required: true }, // YYYY-MM-DD
  hora: { type: String, required: true }, // HH:mm
  cliente: { type: Schema.Types.ObjectId, ref: 'Customer', required: true, index: true },
  tipo: { type: String, required: true },
  eliminado: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

const Cita = mongoose.model('Cita', citaSchema);

export default Cita;
