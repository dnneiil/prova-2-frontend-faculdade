#!/usr/bin/env bash
# Roda os testes da prova (seção 7.1 e 9.2) e grava os resultados em docs/provas.md.
# Uso (com o projeto no ar, depois de migrate, seed e reindex):  bash scripts/provas.sh

cd "$(dirname "$0")/.." || exit 1
OUT=docs/provas.md
BASE=http://localhost:${NGINX_WEB_PORT:-8080}
MCP=http://localhost:${MCP_PORT:-3003}/mcp

# Testa uma porta do host com nc; sem nc, usa o /dev/tcp do bash
port_test() {
    if command -v nc > /dev/null; then
        nc -zv -w 3 localhost "$1" 2>&1
        return
    fi
    (timeout 3 bash -c "</dev/tcp/localhost/$1") 2>&1 && echo "localhost $1: conectou" || echo "localhost $1: recusou"
}

section() {
    printf '\n## %s\n\n' "$1" >> "$OUT"
}

run() {
    local output
    output=$(bash -c "$1" 2>&1)
    printf '```\n$ %s\n%s\n```\n' "$1" "$output" >> "$OUT"
}

echo "# Provas (geradas por scripts/provas.sh em $(date '+%d/%m/%Y %H:%M'))" > "$OUT"

TOKEN=$(curl -s -X POST "$BASE/api/login" -d 'email=teste@exemplo.com&password=123456' | sed -E 's/.*"token":"([^"]+)".*/\1/')
export TOKEN BASE MCP

section "Containers no ar"
run "docker compose ps --format 'table {{.Service}}\t{{.Status}}\t{{.Ports}}'"

section "Redes: quem está em cada uma (docker network inspect)"
run "docker network inspect prova2_edge-network --format '{{range .Containers}}{{.Name}}{{\"\\n\"}}{{end}}'"
run "docker network inspect prova2_data-network --format '{{range .Containers}}{{.Name}}{{\"\\n\"}}{{end}}'"

section "Bancos escondidos: do host, a porta recusa (Postgres 5432, Elasticsearch 9200, Redis 6379)"
for port in 5432 9200 6379; do
    printf '```\n$ nc -zv localhost %s\n' "$port" >> "$OUT"
    port_test "$port" >> "$OUT"
    printf '```\n' >> "$OUT"
done

section "De dentro do Nginx, o Postgres NÃO é alcançável (o Nginx não está na data-network)"
run "docker compose exec -T nginx-container nc -zv -w 3 postgres_host 5432"

section "De dentro do nodeweb (a ponte), o Postgres conecta"
run "docker compose exec -T nodeweb-container nc -zv -w 3 postgres_host 5432"

section "Sem token: 401"
run "curl -s -i \$BASE/api/me | head -1; curl -s \$BASE/api/me"

section "API contextual: GET /me com o cookie auth_token (sem password na resposta)"
run "curl -s --cookie \"auth_token=\$TOKEN\" \$BASE/api/me | head -c 400"

section "Cache Redis: criar um curso invalida a listagem; depois a mesma listagem duas vezes dá MISS e HIT"
run "curl -s --cookie \"auth_token=\$TOKEN\" -H 'Content-Type: application/json' -d '{\"name\":\"Curso da Prova \$\$\",\"professor\":\"Teste\"}' \$BASE/api/courses > /tmp/curso-prova.json; echo 'POST /courses (invalida o cache)'"
run "curl -s -o /dev/null -D - --cookie \"auth_token=\$TOKEN\" \"\$BASE/api/courses?page=1&limit=10\" | grep -i x-cache; curl -s -o /dev/null -D - --cookie \"auth_token=\$TOKEN\" \"\$BASE/api/courses?page=1&limit=10\" | grep -i x-cache"
run "ID=\$(sed -E 's/.*\"id\":([0-9]+).*/\\1/' /tmp/curso-prova.json); curl -s -o /dev/null -w 'DELETE /courses/'\$ID' -> %{http_code}\\n' -X DELETE --cookie \"auth_token=\$TOKEN\" \$BASE/api/courses/\$ID"

section "Busca no Elasticsearch com erro de digitação (mariana duart)"
run "curl -s --cookie \"auth_token=\$TOKEN\" \"\$BASE/api/search/users?q=mariana%20duart\""

section "/metrics fechado para o navegador (404 pelo Nginx)"
run "curl -s -o /dev/null -w '%{http_code}\n' \$BASE/api/metrics; curl -s -o /dev/null -w '%{http_code}\n' \$BASE/metrics"

section "/metrics na rede interna (o Prometheus lê pela data-network)"
run "docker compose exec -T prometheus-container wget -qO- http://nodeweb_host:3000/metrics | grep -E '^(cache_hits_total|cache_misses_total|jobs_dispatched_total)'"

section "Prometheus coletando os alvos"
run "docker compose exec -T prometheus-container wget -qO- 'http://localhost:9090/api/v1/targets?state=active' | grep -oE '\"(scrapeUrl|health)\":\"[^\"]*\"'"

section "MCP: tools/list"
run "curl -s -X POST \$MCP -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -d '{\"jsonrpc\":\"2.0\",\"id\":1,\"method\":\"tools/list\"}' | grep -o '\"name\":\"[a-z_]*\"'"

section "MCP: tools/call buscar_usuarios"
run "curl -s -X POST \$MCP -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -d '{\"jsonrpc\":\"2.0\",\"id\":2,\"method\":\"tools/call\",\"params\":{\"name\":\"buscar_usuarios\",\"arguments\":{\"termo\":\"mariana duart\"}}}'"

section "MCP: tools/call alunos_do_curso (curso 3)"
run "curl -s -X POST \$MCP -H 'Content-Type: application/json' -H 'Accept: application/json, text/event-stream' -d '{\"jsonrpc\":\"2.0\",\"id\":3,\"method\":\"tools/call\",\"params\":{\"name\":\"alunos_do_curso\",\"arguments\":{\"curso_id\":3}}}' | head -c 600"

section "Worker da fila sync-elastic (SyncElasticJob)"
run "docker compose logs --no-log-prefix --tail=8 nodeworkersyncelastic-container"

section "Worker da fila save-message (SaveMessageJob)"
run "docker compose logs --no-log-prefix --tail=8 nodeworkersavemessage-container"

section "Websocket: Events carregados e fila dinâmica ligada ao exchange"
run "docker compose logs --no-log-prefix --tail=8 nodewebsocket-container"

echo "Pronto: resultados em $OUT"
