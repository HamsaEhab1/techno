import { z } from "zod";
import { MAX_PREFERENCES, SCORE_MIN, SCORE_MAX } from "@/lib/constants";

export const signupSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "يرجى إدخال الاسم بالكامل."),
    email: z.email("يرجى إدخال بريد إلكتروني صحيح."),
    password: z
      .string()
      .min(8, "كلمة المرور يجب أن تحتوي على 8 أحرف على الأقل."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "كلمتا المرور غير متطابقتين.",
    path: ["confirmPassword"],
  });

export const loginSchema = z.object({
  email: z.email("يرجى إدخال بريد إلكتروني صحيح."),
  password: z.string().min(1, "يرجى إدخال كلمة المرور."),
  rememberMe: z.boolean().optional().default(false),
});

export const scoreSchema = z
  .number()
  .min(SCORE_MIN, "يرجى إدخال مجموع صحيح بين 0 و100.")
  .max(SCORE_MAX, "يرجى إدخال مجموع صحيح بين 0 و100.");

export const addPreferenceSchema = z.object({
  institutionId: z.string().min(1, "يرجى اختيار مؤسسة."),
  preferenceNumber: z
    .number()
    .int()
    .min(1, `رقم الرغبة يجب أن يكون بين 1 و${MAX_PREFERENCES}.`)
    .max(
      MAX_PREFERENCES,
      `رقم الرغبة يجب أن يكون بين 1 و${MAX_PREFERENCES}.`,
    ),
});

export const reorderPreferenceSchema = z.object({
  id: z.string().min(1, "يرجى اختيار رغبة."),
  targetPreferenceNumber: z
    .number()
    .int()
    .min(1, `رقم الرغبة يجب أن يكون بين 1 و${MAX_PREFERENCES}.`)
    .max(
      MAX_PREFERENCES,
      `رقم الرغبة يجب أن يكون بين 1 و${MAX_PREFERENCES}.`,
    ),
});

export const updatePreferenceSchema = z
  .object({
    institutionId: z.string().min(1).optional(),
    preferenceNumber: z
      .number()
      .int()
      .min(1, `رقم الرغبة يجب أن يكون بين 1 و${MAX_PREFERENCES}.`)
      .max(
        MAX_PREFERENCES,
        `رقم الرغبة يجب أن يكون بين 1 و${MAX_PREFERENCES}.`,
      )
      .optional(),
  })
  .refine(
    (data) => data.institutionId != null || data.preferenceNumber != null,
    { message: "لا توجد بيانات للتحديث." },
  );

export type SignupInput = z.infer<typeof signupSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type AddPreferenceInput = z.infer<typeof addPreferenceSchema>;
export type UpdatePreferenceInput = z.infer<typeof updatePreferenceSchema>;
export type ReorderPreferenceInput = z.infer<typeof reorderPreferenceSchema>;
