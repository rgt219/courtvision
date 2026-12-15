set -eu
: "${RDS_HOST:?}" "${ADMIN_PWD:?}" "${APP_USER:?}" "${APP_PWD:?}"
DB="$MYSQL_DATABASE" 

rds() { MYSQL_PWD="$ADMIN_PWD" mysql --host="$RDS_HOST" --user=admin --ssl-mode=REQUIRED "$@"; }
echo "1/3 Creating database $DB and user $APP_USER on RDS"
rds <<SQL
CREATE DATABASE IF NOT EXISTS \`$DB\`;
CREATE USER IF NOT EXISTS '$APP_USER'@'%' IDENTIFIED BY '$APP_PWD';
ALTER USER '$APP_USER'@'%' IDENTIFIED BY '$APP_PWD';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES ON \`$DB\`.* TO
'$APP_USER'@'%';
SQL
echo "2/3 Copying $DB from this container to RDS (a few minutes)"
MYSQL_PWD="$MYSQL_PASSWORD" mysqldump --user="$MYSQL_USER" \
--single-transaction --no-tablespaces --set-gtid-purged=OFF "$DB" \
| rds "$DB"
echo "3/3 Row counts on RDS"
rds --table "$DB" <<SQL
SELECT 'team' AS table_name, COUNT(*) AS row_count FROM team
UNION ALL SELECT 'player', COUNT(*) FROM player
UNION ALL SELECT 'game', COUNT(*) FROM game
UNION ALL SELECT 'player_game_stats', COUNT(*) FROM player_game_stats;
SQL
