import { Request, Response } from 'express';
import AgentProfile from '../models/agentProfile.model';

function normalizeSlug(value: string): string {
  return (value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 40);
}

function toPublic(doc: any) {
  if (!doc) return null;
  const o = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    ownerKey: o.ownerKey,
    ownerEmail: o.ownerEmail || '',
    slug: o.slug,
    displayName: o.displayName || '',
    role: o.role || 'Agente inmobiliario',
    zone: o.zone || '',
    specialty: o.specialty || '',
    bio: o.bio || '',
    phone: o.phone || '',
    photoUrl: o.photoUrl || '',
    coverUrl: o.coverUrl || '',
    listings: Array.isArray(o.listings) ? o.listings : [],
    updatedAt: o.updatedAt ? new Date(o.updatedAt).toISOString() : new Date().toISOString(),
  };
}

/** Perfil público por slug */
export const getBySlug = async (req: Request, res: Response) => {
  try {
    const slug = normalizeSlug(req.params.slug);
    if (!slug) {
      res.status(400).json({ error: 'Slug inválido' });
      return;
    }

    const profile = await AgentProfile.findOne({ slug });
    if (!profile) {
      res.status(404).json({ error: 'Perfil no encontrado' });
      return;
    }

    res.json({ profile: toPublic(profile) });
  } catch (error) {
    console.error('❌ Error getBySlug agent:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

/** Perfil del dueño (firebase uid / ownerKey) */
export const getMine = async (req: Request, res: Response) => {
  try {
    const ownerKey = String(req.params.ownerKey || '').trim();
    if (!ownerKey) {
      res.status(400).json({ error: 'ownerKey requerido' });
      return;
    }

    const profile = await AgentProfile.findOne({ ownerKey });
    if (!profile) {
      res.status(404).json({ error: 'Perfil no encontrado' });
      return;
    }

    res.json({ profile: toPublic(profile) });
  } catch (error) {
    console.error('❌ Error getMine agent:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

/** Crear o actualizar perfil del agente */
export const upsertMine = async (req: Request, res: Response) => {
  try {
    const {
      ownerKey,
      ownerEmail,
      slug,
      displayName,
      role,
      zone,
      specialty,
      bio,
      phone,
      photoUrl,
      coverUrl,
      listings,
    } = req.body || {};

    const key = String(ownerKey || '').trim();
    if (!key) {
      res.status(400).json({ error: 'ownerKey es obligatorio' });
      return;
    }

    const cleanSlug = normalizeSlug(slug);
    if (!cleanSlug) {
      res.status(400).json({ error: 'La URL pública no puede estar vacía' });
      return;
    }

    const name = String(displayName || '').trim();
    if (!name) {
      res.status(400).json({ error: 'El nombre es obligatorio' });
      return;
    }

    const slugTaken = await AgentProfile.findOne({
      slug: cleanSlug,
      ownerKey: { $ne: key },
    });
    if (slugTaken) {
      res.status(409).json({ error: 'Esa URL pública ya está en uso' });
      return;
    }

    const cleanListings = Array.isArray(listings)
      ? listings.map((l: any) => ({
          id: String(l?.id || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`),
          title: String(l?.title || '').trim(),
          details: String(l?.details || '').trim(),
          price: String(l?.price || '').trim(),
        }))
      : [];

    const payload = {
      ownerKey: key,
      ownerEmail: String(ownerEmail || '').trim().toLowerCase(),
      slug: cleanSlug,
      displayName: name,
      role: String(role || '').trim() || 'Agente inmobiliario',
      zone: String(zone || '').trim(),
      specialty: String(specialty || '').trim(),
      bio: String(bio || '').trim(),
      phone: String(phone || '').trim(),
      photoUrl: String(photoUrl || '').trim(),
      coverUrl: String(coverUrl || '').trim(),
      listings: cleanListings,
    };

    const profile = await AgentProfile.findOneAndUpdate(
      { ownerKey: key },
      { $set: payload },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.json({ message: 'Perfil guardado', profile: toPublic(profile) });
  } catch (error: any) {
    if (error?.code === 11000) {
      res.status(409).json({ error: 'Esa URL pública ya está en uso' });
      return;
    }
    console.error('❌ Error upsertMine agent:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
