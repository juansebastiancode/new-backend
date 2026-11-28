import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IHorarioHabitual {
  dias: number[]; // 1=Lunes ... 7=Domingo
  horaInicio: string; // HH:mm
  horaFin: string; // HH:mm
}

export interface IProject extends Document {
  userId: Types.ObjectId;
  name: string;
  sector: string;
  description?: string;
  type?: string;
  enabledTabs?: string[];
  horario?: IHorarioHabitual;
  createdAt: Date;
}

const HorarioSchema = new Schema<IHorarioHabitual>({
  dias: { type: [Number], default: [1, 2, 3, 4, 5] },
  horaInicio: { type: String, default: '09:00' },
  horaFin: { type: String, default: '18:00' },
}, { _id: false });

const ProjectSchema = new Schema<IProject>({
  userId: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
  name: { type: String, required: true },
  sector: { type: String, default: '' },
  description: { type: String, default: '' },
  type: { type: String, default: '' },
  enabledTabs: { type: [String], default: [] },
  horario: {
    type: HorarioSchema,
    default: () => ({ dias: [1, 2, 3, 4, 5], horaInicio: '09:00', horaFin: '18:00' })
  },
  createdAt: { type: Date, default: Date.now },
});

export const ProjectModel = mongoose.model<IProject>('Project', ProjectSchema);


