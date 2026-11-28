import { Request, Response } from 'express';
import Cita from '../models/cita.model';

export const createCita = async (req: Request, res: Response) => {
  try {
    const { projectId, fecha, hora, cliente, tipo } = req.body;

    if (!projectId || !fecha || !hora || !cliente || !tipo) {
      res.status(400).json({ error: 'Faltan campos obligatorios: projectId, fecha, hora, cliente, tipo' });
      return;
    }

    const nuevaCita = new Cita({
      projectId,
      fecha,
      hora,
      cliente,
      tipo,
      eliminado: false
    });

    const saved = await nuevaCita.save();
    const populated = await Cita.findById(saved._id).populate('cliente', 'nombre email telefono');

    res.status(201).json({
      message: 'Cita creada exitosamente',
      cita: populated
    });
  } catch (error: any) {
    console.error('❌ Error al crear cita:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getCitas = async (req: Request, res: Response) => {
  try {
    const { projectId, fecha, cliente, tipo } = req.query;

    const query: any = { eliminado: false };
    if (projectId) query.projectId = projectId;
    if (fecha) query.fecha = fecha;
    if (cliente) query.cliente = cliente;
    if (tipo) query.tipo = tipo;

    const citas = await Cita.find(query)
      .populate('cliente', 'nombre email telefono')
      .sort({ fecha: 1, hora: 1 });

    res.status(200).json(citas);
  } catch (error: any) {
    console.error('❌ Error al obtener citas:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getCitaById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const cita = await Cita.findOne({ _id: id, eliminado: false })
      .populate('cliente', 'nombre email telefono');

    if (!cita) {
      res.status(404).json({ error: 'Cita no encontrada' });
      return;
    }

    res.status(200).json(cita);
  } catch (error: any) {
    console.error('❌ Error al obtener cita:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const updateCita = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { fecha, hora, cliente, tipo } = req.body;

    const updateData: any = {};
    if (fecha !== undefined) updateData.fecha = fecha;
    if (hora !== undefined) updateData.hora = hora;
    if (cliente !== undefined) updateData.cliente = cliente;
    if (tipo !== undefined) updateData.tipo = tipo;

    const updated = await Cita.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true
    }).populate('cliente', 'nombre email telefono');

    if (!updated || updated.eliminado) {
      res.status(404).json({ error: 'Cita no encontrada' });
      return;
    }

    res.status(200).json({
      message: 'Cita actualizada exitosamente',
      cita: updated
    });
  } catch (error: any) {
    console.error('❌ Error al actualizar cita:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const deleteCita = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const deleted = await Cita.findByIdAndUpdate(
      id,
      { eliminado: true },
      { new: true }
    );

    if (!deleted) {
      res.status(404).json({ error: 'Cita no encontrada' });
      return;
    }

    res.status(200).json({ message: 'Cita eliminada exitosamente' });
  } catch (error: any) {
    console.error('❌ Error al eliminar cita:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
