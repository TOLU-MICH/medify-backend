import z from "zod";

export const departmentValidation = z.object({
  name: z.string().min(3, "department name can not be less than 3 characters"),
});
