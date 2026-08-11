-- 创建训练记录表
CREATE TABLE IF NOT EXISTS training_records (
  id SERIAL PRIMARY KEY,
  doctor_id VARCHAR(64) NOT NULL,
  doctor_name VARCHAR(64),
  department VARCHAR(64) NOT NULL,
  case_name VARCHAR(128) NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  level VARCHAR(32),
  total_messages INTEGER DEFAULT 0,
  duration_seconds INTEGER DEFAULT 0,
  violations INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_training_records_doctor_id ON training_records(doctor_id);
CREATE INDEX IF NOT EXISTS idx_training_records_department ON training_records(department);
CREATE INDEX IF NOT EXISTS idx_training_records_created_at ON training_records(created_at);
