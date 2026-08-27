import { pgTable, serial, timestamp, varchar, integer, jsonb, index } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

// 儿科训练会话记录
export const pediaTrainingSessions = pgTable(
	"pedia_training_sessions",
	{
		id: serial("id").primaryKey(),
		session_id: varchar("session_id", { length: 64 }).notNull().unique(),
		doctor_name: varchar("doctor_name", { length: 64 }).notNull().default("未知医生"),
		doctor_tag: varchar("doctor_tag", { length: 16 }),
		case_id: varchar("case_id", { length: 64 }).notNull(),
		case_name: varchar("case_name", { length: 255 }).notNull(),
		total_time: integer("total_time").notNull().default(0),
		final_score: integer("final_score").notNull().default(0),
		inquiry_score: integer("inquiry_score").notNull().default(0),
		exam_score: integer("exam_score").notNull().default(0),
		diagnosis_score: integer("diagnosis_score").notNull().default(0),
		detected_diagnosis: varchar("detected_diagnosis", { length: 255 }),
		prescriptions: jsonb("prescriptions").default(sql`'[]'::jsonb`),
		lab_orders: jsonb("lab_orders").default(sql`'[]'::jsonb`),
		hidden_clue_hits: integer("hidden_clue_hits").notNull().default(0),
		hidden_clue_total: integer("hidden_clue_total").notNull().default(0),
		stages_completed: jsonb("stages_completed").default(sql`'{}'::jsonb`),
		messages: jsonb("messages").default(sql`'[]'::jsonb`),
		created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(table) => [
		index("pedia_training_sessions_doctor_name_idx").on(table.doctor_name),
		index("pedia_training_sessions_case_id_idx").on(table.case_id),
		index("pedia_training_sessions_created_at_idx").on(table.created_at),
		index("pedia_training_sessions_session_id_idx").on(table.session_id),
	]
);

export type PediaTrainingSession = typeof pediaTrainingSessions.$inferSelect;

// 通用训练记录（呼吸/耳鼻喉/眼科/感染/妇科/男科等）
export const trainingRecords = pgTable(
  "training_records",
  {
    id: serial("id").primaryKey(),
    session_id: varchar("session_id", { length: 64 }).notNull().unique(),
    department: varchar("department", { length: 32 }).notNull(), // respiratory, ent, ophthalmology, infectious, gynecology2, andrology
    doctor_name: varchar("doctor_name", { length: 64 }).notNull().default("未知医生"),
    case_id: varchar("case_id", { length: 64 }).notNull(),
    case_name: varchar("case_name", { length: 255 }).notNull(),
    difficulty: varchar("difficulty", { length: 16 }),
    patient_name: varchar("patient_name", { length: 64 }).default(""),
    score: integer("score").notNull().default(0), // AI 评分
    total_score: integer("total_score").notNull().default(100),
    duration_sec: integer("duration_sec").notNull().default(0),
    inquiry_score: integer("inquiry_score").default(0),
    diagnosis_score: integer("diagnosis_score").default(0),
    treatment_score: integer("treatment_score").default(0),
    total_time: integer("total_time").notNull().default(0), // 兼容旧字段
    manual_score: integer("manual_score"), // 人工评分
    manual_feedback: varchar("manual_feedback", { length: 1000 }), // 人工反馈
    evaluator_name: varchar("evaluator_name", { length: 64 }), // 评估人姓名
    evaluation_comment: varchar("evaluation_comment", { length: 2000 }), // 评估意见
    evaluated_at: timestamp("evaluated_at", { withTimezone: true }), // 评估时间
    completed_at: timestamp("completed_at", { withTimezone: true }), // 完成时间
    status: varchar("status", { length: 16 }).notNull().default("completed"), // completed, evaluating
    chat_messages: jsonb("chat_messages").default(sql`'[]'::jsonb`), // 聊天记录
    prescriptions: jsonb("prescriptions").default(sql`'[]'::jsonb`),
    exams: jsonb("exams").default(sql`'[]'::jsonb`),
    diagnosis_list: jsonb("diagnosis_list").default(sql`'[]'::jsonb`),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("training_records_department_idx").on(table.department),
    index("training_records_doctor_name_idx").on(table.doctor_name),
    index("training_records_case_id_idx").on(table.case_id),
    index("training_records_created_at_idx").on(table.created_at),
    index("training_records_session_id_idx").on(table.session_id),
  ]
);

export type TrainingRecord = typeof trainingRecords.$inferSelect;
