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
