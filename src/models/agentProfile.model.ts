import mongoose, { Schema, Document } from 'mongoose';

export interface IAgentListing {
  id: string;
  title: string;
  details: string;
  price: string;
}

export interface IAgentProfile extends Document {
  ownerKey: string;
  ownerEmail: string;
  slug: string;
  displayName: string;
  role: string;
  zone: string;
  specialty: string;
  bio: string;
  phone: string;
  photoUrl: string;
  coverUrl: string;
  listings: IAgentListing[];
  updatedAt: Date;
  createdAt: Date;
}

const ListingSchema = new Schema<IAgentListing>({
  id: { type: String, required: true },
  title: { type: String, default: '' },
  details: { type: String, default: '' },
  price: { type: String, default: '' },
}, { _id: false });

const AgentProfileSchema = new Schema<IAgentProfile>({
  ownerKey: { type: String, required: true, unique: true, index: true },
  ownerEmail: { type: String, default: '', index: true },
  slug: { type: String, required: true, unique: true, index: true },
  displayName: { type: String, default: '' },
  role: { type: String, default: 'Agente inmobiliario' },
  zone: { type: String, default: '' },
  specialty: { type: String, default: '' },
  bio: { type: String, default: '' },
  phone: { type: String, default: '' },
  photoUrl: { type: String, default: '' },
  coverUrl: { type: String, default: '' },
  listings: { type: [ListingSchema], default: [] },
}, { timestamps: true });

const AgentProfile = mongoose.model<IAgentProfile>('AgentProfile', AgentProfileSchema);

export default AgentProfile;
