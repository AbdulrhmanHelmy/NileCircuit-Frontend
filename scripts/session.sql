CREATE TABLE IF NOT EXISTS nc_sessions (
id CHAR(64) CHARACTER SET ascii PRIMARY KEY,
sealed TEXT NOT NULL,
expires DATETIME NOT NULL,
INDEX session_expiry(expires)
) ENGINE=InnoDB;
