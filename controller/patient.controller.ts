import { Request, Response } from "express";
import { Patient } from "../scheme/user.scheme.js";
import {
  createPatientSchema,
  editPatientSchema,
} from "../validation/patient.validation.js";
import { notify } from "./notification_controller.js";
import { FailedNotification } from "../scheme/notification_schema.js";

export const createPatient = async (req: Request, res: Response) => {
  try {
    const result = createPatientSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        message: "Validation failed",
        error: result.error.message,
      });
    }

    const patient = await Patient.create(result.data);

    if (result.data.doctorAssigned) {
      notify({
        recipientId: result.data.doctorAssigned,
        type: "PATIENT_ASSIGNED",
        title: "New Patient Assigned",
        message: `A new patient (${patient.fullName}) has been assigned to you`,
        resourceType: "Patient",
        resourceId: patient._id.toString(),
      }).catch(async (err) => {
        await FailedNotification.create({
          payload: {
            recipientId: result.data.doctorAssigned,
            type: "PATIENT_ASSIGNED",
            title: "New Patient Assigned",
            message: `A new patient (${patient.fullName}) has been assigned to you`,
            resourceType: "Patient",
            resourceId: patient._id.toString(),
          },
          lastError: err.message || "Unknown error in notification",
          nextRetryAt: new Date(),
        });
      });
    }

    return res.status(201).json({
      message: "Patient created successfully",
      data: patient,
    });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error });
  }
};

export const editPatient = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const result = editPatientSchema.safeParse(req.body);
    if (!result.success) {
      return res.status(400).json({
        message: "Validation failed",
        error: result.error,
      });
    }

    const patient = await Patient.findById(id);
    if (!patient || patient.isDeleted) {
      return res.status(404).json({ message: "Patient not found" });
    }

    const updatePatient = await Patient.findByIdAndUpdate(id, result.data, {
      new: true,
    });

    return res
      .status(200)
      .json({ message: "Patient updated successfully", data: updatePatient });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error });
  }
};

export const getAssignedPatients = async (req: Request, res: Response) => {
  try {
    const id = ((req.query.doctorId as string) || (req as any).user.id).trim();

    const patients = await Patient.find({
      doctorAssigned: id,
      isDeleted: false,
    }).populate("doctorAssigned");

    return res.status(200).json({ data: patients });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error });
  }
};

export const getPatient = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { role } = (req as any).user;

    const query: Record<string, any> = { _id: id };
    if (role !== "admin") query.isDeleted = false;

    const patient = await Patient.findOne(query).populate("doctorAssigned");
    if (!patient) {
      return res.status(404).json({
        message: "Patient not found",
        error: `Patient with id ${id} not found`,
      });
    }

    return res.status(200).json({ data: patient });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error });
  }
};

export const deletePatient = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(401).json({
        message: "patient id is required",
        error: "missing patient id ",
      });
    }

    const patient = await Patient.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true },
    );

    if (!patient) {
      return res.status(404).json({ message: "Patient not found" });
    }

    return res.status(200).json({ message: "Patient deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error });
  }
};

export const getAllPatients = async (req: Request, res: Response) => {
  try {
    const patients = await Patient.find().populate("doctorAssigned");
    return res.status(200).json({
      message: "",
      data: patients,
    });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error });
  }
};
