# Vérification des faits techniques X-Road (`FACT_CHECK`)

> **Date** : 30/11/2026  
> **Sources consultées** :
> - Documents locaux : `XRoad7_Administrator_Handbook_XCPng_XenOrchestra.pdf` (guide lab haut niveau), `Schemas XRoad.pdf` + 4 diagrammes officiels NIIS (`x-road-security-server-architecture-diagram.png`, `X-Road_Protocols.png`, `arc-ss_security_server_component_diagram.png`, `arc-ss_security_server_process_diagram.png`).
> - Documentation officielle NIIS : `docs.x-road.global` et dépôt `nordic-institute/X-Road` (vérifié le 30/11/2026).

| Domaine | Affirmation dans l'application | Source officielle | Statut | Action effectuée |
| :--- | :--- | :--- | :---: | :--- |
| **Ports inter-SS** | TCP `5500` (messagerie mTLS) et `5577` (OCSP) entre Security Servers | NIIS Security Server Firewall / Architecture (`docs.x-road.global`) | ✅ Confirmé | Conservé et sourcé |
| **Port Admin UI** | TCP `4000` (HTTPS) pour Admin UI & Management REST API | NIIS Security & Central Server User Guide (`docs.x-road.global`) | ✅ Confirmé | Conservé |
| **Port 4001 Central Server** | Décrit auparavant comme « Management Services » générique | NIIS Architecture / Firewall (`docs.x-road.global`) : port `4001` dédié aux **requêtes d'enregistrement de certificats d'authentification** | 🔧 **Corrigé** | Libellé précisé dans `src/data/topology.ts` |
| **Global Configuration** | Génération par défaut toutes les `60 s` (`global-configuration-generation-rate-in-seconds`), expiration `600 s` (`confExpireIntervalSeconds`) | NIIS `nordic-institute/X-Road` (`ug_cs` / `ig_cs`) | ✅ Confirmé | Conservé |
| **REST `/r1/` & `X-Road-Client`** | Préfixe `/r1/{instance}/{class}/{member}/{subsystem}/{serviceCode}/...` + en-tête obligatoire `X-Road-Client` | NIIS Message Protocol for REST (`pr-rest`) | ✅ Confirmé | Conservé |
| **Erreur ACL** | `Server.ServerProxy.AccessDenied` renvoyée par le Provider Security Server | NIIS Message Protocol / Proxy Error Codes | ✅ Confirmé | Conservé |
| **Erreur mTLS** | `Server.ClientProxy.SslAuthenticationFailed` | NIIS Proxy Error Codes (`nordic-institute/X-Road`) | ✅ Confirmé | Conservé |
| **Erreur Global Config** | `Server.ClientProxy.OutdatedGlobalConf` | NIIS Proxy Error Codes (`nordic-institute/X-Road`) | ✅ Confirmé | Conservé |
| **Erreur TSA & politique** | Paramètre `acceptable-timestamp-failure-period` (horodatage asynchrone par lots, blocage au-delà du seuil) | NIIS System Parameters (`ug_syspar`) | ✅ Confirmé | Conservé |
| **Fichiers de logs X-Road** | `failures.ts` référençait `configuration-client.log`, `acl.log` et `messagelog.log` | NIIS Ubuntu packages : `/var/log/xroad/configuration_client.log` (underscore), `/var/log/xroad/proxy.log` (ACL & addon messagelog), `/var/log/xroad/signer.log` | 🔧 **Corrigé** | Noms corrigés dans `src/data/failures.ts` |
| **Version X-Road Monitoring** | `useMonitoringStore.ts` affichait en dur `7.5.1` | Non sourcé dans les documents locaux (valeur fictive) | 🔧 **Corrigé** | Remplacé par `7.x (sim)` dans `src/store/useMonitoringStore.ts` |
| **Architecture interne SS** | Security Server détaillé en 13 sous-composants NIIS (`xroad-proxy`, `xroad-proxy-ui-api`, `xroad-signer`, `xroad-confclient`, `postgresql`, addons `messagelog`/`metadata`/`opmonitor`/`monitor`/`autologin`, **ACME RFC 8555**, **SSCD/HSM**) + vue Radiographie | Diagrammes NIIS `arc-ss_security_server_component_diagram.png` & `arc-ss_security_server_process_diagram.png` | ✅ **Implémenté (C2)** | `src/data/securityServerInternals.ts` + `SecurityServerXRay.tsx` + `INC-06` |
