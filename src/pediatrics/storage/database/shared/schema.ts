import { pgTable, serial, timestamp, varchar, integer, jsonb, index } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";


export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

export const consultationSessions = pgTable(
	"consultation_sessions",
	{
		id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
		session_id: varchar("session_id", { length: 64 }).notNull().unique(),
		doctor_tag: varchar("doctor_tag", { length: 32 }).notNull(),
		case_id: varchar("case_id", { length: 64 }).notNull(),
		case_name: varchar("case_name", { length: 128 }).notNull(),
		ended_at: timestamp("ended_at", { withTimezone: true }).notNull(),
		duration_sec: integer("duration_sec").notNull(),
		final_score: integer("final_score").notNull(),
		inquiry_score: integer("inquiry_score").notNull(),
		exam_score: integer("exam_score").notNull(),
		diagnosis_score: integer("diagnosis_score").notNull(),
		detected_diagnosis: varchar("detected_diagnosis", { length: 256 }),
		prescriptions: jsonb("prescriptions").notNull(),
		lab_orders: jsonb("lab_orders").notNull(),
		hidden_clue_hits: integer("hidden_clue_hits").notNull(),
		hidden_clue_total: integer("hidden_clue_total").notNull(),
		stages_completed: jsonb("stages_completed").notNull(),
		messages: jsonb("messages"),
		created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
	},
	(table) => [
		index("consult_case_id_idx").on(table.case_id),
		index("consult_doctor_tag_idx").on(table.doctor_tag),
		index("consult_created_at_idx").on(table.created_at),
	]
);
