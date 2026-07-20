importClass(Packages.com.google.gson.Gson);
importClass(Packages.org.apache.http.impl.client.HttpClients);
importClass(Packages.org.apache.http.client.methods.HttpPost);
importClass(Packages.org.apache.http.entity.StringEntity);
importClass(Packages.org.apache.http.util.EntityUtils);

// Cripto/Util
importClass(Packages.javax.crypto.Mac);
importClass(Packages.javax.crypto.spec.SecretKeySpec);
importClass(Packages.java.net.URI);
importClass(Packages.java.util.UUID);
importClass(Packages.java.util.TreeMap);
importClass(Packages.java.util.LinkedHashMap);
importClass(Packages.java.lang.System);

var _CONNECTOR_CONFIG = null;
var _CONNECTOR_CONFIG_DATASET = "ds_connector";

/**
 * Carrega configuração do conector (com cache em memória, igual ao seu)
 */
function loadConnectorConfig(env) {
    if (_CONNECTOR_CONFIG != null) return _CONNECTOR_CONFIG;

    var constraints = null;
    if (env && String(env).length > 0) {
        var ENV_UP = String(env).toUpperCase();
        constraints = [
            DatasetFactory.createConstraint(
                "ENV",
                ENV_UP,
                ENV_UP,
                ConstraintType.MUST
            ),
        ];
    }

    var ds = DatasetFactory.getDataset(
        _CONNECTOR_CONFIG_DATASET,
        null,
        constraints,
        null
    );
    if (!ds || ds.rowsCount == 0) {
        throw (
            _CONNECTOR_CONFIG_DATASET +
            " não retornou dados" +
            (env ? " (ENV=" + env + ")" : "")
        );
    }

    var cfg = {};
    for (var c = 0; c < ds.getColumnsCount(); c++) {
        var colName = ds.getColumnName(c);
        cfg[colName] = ds.getValue(0, colName);
    }

    _CONNECTOR_CONFIG = cfg;
    return _CONNECTOR_CONFIG;
}

function getConnectorConfig(fieldName) {
    if (_CONNECTOR_CONFIG == null) loadConnectorConfig();
    if (!_CONNECTOR_CONFIG.hasOwnProperty(fieldName)) {
        throw (
            "Campo '" +
            fieldName +
            "' não encontrado em " +
            _CONNECTOR_CONFIG_DATASET +
            "."
        );
    }
    return _CONNECTOR_CONFIG[fieldName];
}

/** RFC3986 percent-encode (não usar URLEncoder padrão, pois troca ' ' por '+') */
function rfc3986Encode(str) {
    if (str == null) return "";
    var s = String(str);
    var out = "";
    for (var i = 0; i < s.length; i++) {
        var ch = s.charAt(i);
        var code = s.charCodeAt(i);
        var unreserved =
            (code >= 0x41 && code <= 0x5a) || // A-Z
            (code >= 0x61 && code <= 0x7a) || // a-z
            (code >= 0x30 && code <= 0x39) || // 0-9
            ch == "-" ||
            ch == "." ||
            ch == "_" ||
            ch == "~";
        if (unreserved) {
            out += ch;
        } else {
            var hex = code.toString(16).toUpperCase();
            if (hex.length < 2) hex = "0" + hex;
            out += "%" + hex;
        }
    }
    return out;
}

/** Extrai query params da URL para incluir na assinatura */
function getQueryParams(uriObj) {
    var map = new LinkedHashMap(); // mantém ordem de inserção (não é necessário, mas ok)
    var query = uriObj.getQuery();
    if (!query) return map;
    var parts = String(query).split("&");
    for (var i = 0; i < parts.length; i++) {
        if (!parts[i]) continue;
        var kv = parts[i].split("=");
        var k = rfc3986Encode(decodeURIComponent(kv[0]));
        var v = kv.length > 1 ? rfc3986Encode(decodeURIComponent(kv[1])) : "";
        map.put(k, v);
    }
    return map;
}

/** Normaliza a URL base (sem query e fragment) */
function normalizedBaseUrl(uriObj) {
    var scheme = String(uriObj.getScheme()).toLowerCase();
    var host = String(uriObj.getHost()).toLowerCase();
    var port = uriObj.getPort();
    var path = uriObj.getRawPath(); // já codificado

    // Porta padrão pode ser omitida
    var includePort =
        port != -1 &&
        !((scheme == "http" && port == 80) || (scheme == "https" && port == 443));
    var base =
        scheme +
        "://" +
        host +
        (includePort ? ":" + port : "") +
        (path ? path : "/");
    return base;
}

function oauthNonce() {
    var uuid = UUID.randomUUID().toString(); // Java String
    return ("" + uuid).split("-").join(""); // força JS String + evita regex
}

function oauthTimestamp() {
    return Math.floor(System.currentTimeMillis() / 1000) + "";
}

/** Assina (HMAC-SHA1) e devolve Base64 */
function hmacSha1Base64(key, data) {
    var mac = Mac.getInstance("HmacSHA1");
    var secretKey = new SecretKeySpec(
        new java.lang.String(key).getBytes("UTF-8"),
        "HmacSHA1"
    );
    mac.init(secretKey);
    var raw = mac.doFinal(new java.lang.String(data).getBytes("UTF-8"));
    // Preferir Java 8 Base64 (presente no Fluig)
    return Packages.java.util.Base64.getEncoder().encodeToString(raw);
}

/** Monta o Authorization header OAuth 1.0 (HMAC-SHA1) */
function buildOAuthHeader(
    method,
    url,
    extraParams,
    consumerKey,
    consumerSecret,
    token,
    tokenSecret
) {
    var uri = new URI(url);

    // 1) Parâmetros OAuth obrigatórios
    var oauthParams = new TreeMap(); // ordenação lexicográfica por chave
    oauthParams.put("oauth_consumer_key", consumerKey);
    oauthParams.put("oauth_nonce", oauthNonce());
    oauthParams.put("oauth_signature_method", "HMAC-SHA1");
    oauthParams.put("oauth_timestamp", oauthTimestamp());
    if (token) oauthParams.put("oauth_token", token);
    oauthParams.put("oauth_version", "1.0");

    // 2) Colete todos os params (query + oauth + extras do chamador)
    var all = new TreeMap();
    // Query da URL
    var queryParams = getQueryParams(uri);
    var it = queryParams.entrySet().iterator();
    while (it.hasNext()) {
        var e = it.next();
        all.put(String(e.getKey()), String(e.getValue()));
    }
    // Extras (apenas se forem parte da assinatura, ex.: x-www-form-urlencoded)
    if (extraParams) {
        var it2 = extraParams.entrySet().iterator();
        while (it2.hasNext()) {
            var e2 = it2.next();
            // já deve vir codificado com RFC3986?
            all.put(rfc3986Encode(e2.getKey()), rfc3986Encode(e2.getValue()));
        }
    }
    // Parâmetros OAuth (sem a assinatura ainda)
    var it3 = oauthParams.entrySet().iterator();
    while (it3.hasNext()) {
        var e3 = it3.next();
        all.put(rfc3986Encode(e3.getKey()), rfc3986Encode(e3.getValue()));
    }

    // 3) String de parâmetros normalizada (k=v&k=v..., chaves/valores já RFC3986-encoded)
    var paramPairs = [];
    var it4 = all.entrySet().iterator();
    while (it4.hasNext()) {
        var e4 = it4.next();
        paramPairs.push(String(e4.getKey()) + "=" + String(e4.getValue()));
    }
    var normalizedParams = paramPairs.join("&");

    // 4) Signature Base String
    var baseString =
        String(method).toUpperCase() +
        "&" +
        rfc3986Encode(normalizedBaseUrl(uri)) +
        "&" +
        rfc3986Encode(normalizedParams);

    // 5) Assinatura
    var signingKey =
        rfc3986Encode(consumerSecret) +
        "&" +
        (tokenSecret ? rfc3986Encode(tokenSecret) : "");
    var signature = hmacSha1Base64(signingKey, baseString);

    // 6) Authorization header (apenas pares OAuth + assinatura)
    var authParts = [];
    var it5 = oauthParams.entrySet().iterator();
    while (it5.hasNext()) {
        var eo = it5.next();
        authParts.push(eo.getKey() + '="' + rfc3986Encode(eo.getValue()) + '"');
    }
    authParts.push('oauth_signature="' + rfc3986Encode(signature) + '"');

    return "OAuth " + authParts.join(", ");
}

function createDataset(fields, constraints, sortFields) {
    var ds = DatasetBuilder.newDataset();
    var gson = new Gson();

    ds.addColumn("statusCode");
    ds.addColumn("message");
    ds.addColumn("response");
    ds.addColumn("ProcessId");
    ds.addColumn("instanceId");
    ds.addColumn("processId");

    try {
        // Opcional: ENV por constraint
        var env = null;
        var oauthTokenFromConstraint = null;
        var oauthTokenSecretFromConstraint = null;

        if (constraints) {
            for (var i = 0; i < constraints.length; i++) {
                var f = constraints[i].fieldName;
                var v = constraints[i].initialValue;

                if (f == "ENV") env = v;
                if (f == "oauth_token") oauthTokenFromConstraint = v;
                if (f == "oauth_token_secret") oauthTokenSecretFromConstraint = v;
            }
        }

        loadConnectorConfig(env);

        if (!fields || fields.length == 0) {
            ds.addRow([
                "0",
                "Payload não informado",
                '{"error":"Payload não informado"}',
                "",
                "",
                ""
            ]);
            return ds;
        }
        var payloadJson = fields[0];

        var BASE_URL = getConnectorConfig("FLUIG_BASE_URL");
        var ENDPOINT = getConnectorConfig("FLUIG_START_PROCESS_ENDPOINT");

        var processIdFromConstraint = null;
        if (constraints) {
            for (var i = 0; i < constraints.length; i++) {
                var f = constraints[i].fieldName;
                var v = constraints[i].initialValue;
                if (f == "PROCESS_ID") processIdFromConstraint = v;
            }
        }

        var endpointRaw = String(ENDPOINT);
        if (processIdFromConstraint) {
            endpointRaw = endpointRaw
                .split("{processId}")
                .join(String(processIdFromConstraint));
        }
        if (endpointRaw.indexOf("{processId}") >= 0) {
            throw "ENDPOINT requer {processId}. Informe por constraint PROCESS_ID ou ajuste o ENDPOINT.";
        }
        var URL = String(BASE_URL).replace(/\/$/, "") + endpointRaw;

        // Credenciais OAuth (do dataset de conector)
        var CONSUMER_KEY = getConnectorConfig("FLUIG_API_CONSUMER_KEY");
        var CONSUMER_SECRET = getConnectorConfig("FLUIG_API_CONSUMER_SECRET");
        var ACCESS_TOKEN = getConnectorConfig("FLUIG_API_ACCESS_TOKEN");
        var TOKEN_SECRET = getConnectorConfig("FLUIG_API_TOKEN_SECRET");

        // Método e Content-Type
        var METHOD = "POST";
        var CONTENT_TYPE = "application/json"; // JSON NÃO entra na assinatura

        var bodyParams = null; // JSON → null (não inclui no signature)

        // Monta Authorization OAuth
        var authHeader = buildOAuthHeader(
            METHOD,
            URL,
            bodyParams,
            CONSUMER_KEY,
            CONSUMER_SECRET,
            ACCESS_TOKEN,
            TOKEN_SECRET
        );

        // HTTP client
        var client = HttpClients.createDefault();
        var post = new HttpPost(URL);
        post.setHeader("Content-Type", CONTENT_TYPE);
        post.setHeader("Authorization", authHeader);

        // Corpo JSON
        post.setEntity(new StringEntity(payloadJson, "UTF-8"));

        // Executa
        var resp = client.execute(post);
        var httpStatus = resp.getStatusLine().getStatusCode();
        var body = EntityUtils.toString(resp.getEntity(), "UTF-8") || "";

        // Tenta extrair message/statusCode do JSON de resposta (quando existir)
        var statusInt = httpStatus,
            msg = "",
            procId = "",
            instId = "",
            pid = "";
        try {
            var obj = gson.fromJson(body, java.util.HashMap);
            if (obj) {
                var sc = obj.get("statusCode");
                if (sc != null) {
                    var s = "" + sc;
                    if (s.indexOf(".0") >= 0) s = s.split(".0").join("");
                    var n = parseInt(s, 10);
                    if (!isNaN(n)) statusInt = n;
                }
                var m = obj.get("message");
                if (m != null) msg = "" + m;

                // tenta vários caminhos comuns
                // direto
                pid =
                    obj.get("processInstanceId") ||
                    obj.get("instanceId") ||
                    obj.get("ProcessInstanceId") ||
                "";
                // às vezes vem dentro de "data" ou "content"
                var data = obj.get("data");
                if (!pid && data && data.get) {
                    pid = data.get("processInstanceId") || data.get("instanceId") || "";
                }
                var content = obj.get("content");
                if (!pid && content && content.get) {
                    pid = content.get("processInstanceId") || content.get("instanceId") || "";
                }

                procId = "" + (pid || "");
                procId = procId.replace(".0", "");
                instId = procId;
            }
        } catch (e) {
            /* ignore parse error */
        }
        ds.addRow(["" + statusInt, msg, body, procId, instId, procId]);
        return ds;
    } catch (e) {
        var gsonLocal = new Gson();
        var errMsg = (e && (e.message || e.toString())) || "Erro desconhecido";
        var rawJson = gsonLocal.toJson({ exception: "" + errMsg });
        ds.addRow(["0", "" + errMsg, rawJson, "", "", ""]);
    }
    return ds;
}
