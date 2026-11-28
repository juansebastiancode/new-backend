import mongoose, { Schema, Document, Types } from 'mongoose';

export interface IHorarioHabitual {
  dias: number[]; // 1=Lunes ... 7=Domingo
  horaInicio: string; // HH:mm
  horaFin: string; // HH:mm
  partido?: boolean;
  horaInicio2?: string; // segunda franja (horario partido)
  horaFin2?: string;
}

export interface IWebPublica {
  nombrePublico: string;
  descripcionPublica: string;
  fotoUrl: string; // más adelante
}

export interface IProject extends Document {
  userId: Types.ObjectId;
  name: string;
  sector: string;
  description?: string;
  type?: string;
  enabledTabs?: string[];
  ubicacion?: string;
  servicios?: string[];
  horario?: IHorarioHabitual;
  web?: IWebPublica;
  createdAt: Date;
}

const HorarioSchema = new Schema<IHorarioHabitual>({
  dias: { type: [Number], default: [1, 2, 3, 4, 5] },
  horaInicio: { type: String, default: '09:00' },
  horaFin: { type: String, default: '18:00' },
  partido: { type: Boolean, default: false },
  horaInicio2: { type: String, default: '16:00' },
  horaFin2: { type: String, default: '20:00' },
}, { _id: false });

const WebSchema = new Schema<IWebPublica>({
  nombrePublico: { type: String, default: '' },
  descripcionPublica: { type: String, default: '' },
  fotoUrl: { type: String, default: '' },
}, { _id: false });

const ProjectSchema = new Schema<IProject>({
  userId: { type: Schema.Types.ObjectId, ref: 'Usuario', required: true, index: true },
  name: { type: String, required: true },
  sector: { type: String, default: '' },
  description: { type: String, default: '' },
  type: { type: String, default: '' },
  enabledTabs: { type: [String], default: [] },
  ubicacion: { type: String, default: '' },
  servicios: { type: [String], default: [] },
  horario: {
    type: HorarioSchema,
    default: () => ({ dias: [1, 2, 3, 4, 5], horaInicio: '09:00', horaFin: '18:00' })
  },
  web: {
    type: WebSchema,
    default: () => ({ nombrePublico: '', descripcionPublica: '', fotoUrl: '' })
  },
  createdAt: { type: Date, default: Date.now },
});

export const ProjectModel = mongoose.model<IProject>('Project', ProjectSchema);


