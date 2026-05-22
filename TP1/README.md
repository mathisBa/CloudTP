# Azure Functions Serverless - TP1

Ce dépôt contient une application Azure Functions locale en Node.js avec une architecture simple de type event-driven :

1. une fonction HTTP reçoit une requête
2. elle publie un message dans Azure Queue Storage
3. une seconde fonction se déclenche sur la queue
4. elle persiste les données dans Azure Table Storage

## Architecture

L'application repose sur les composants suivants :

- `httpTrigger` : déclencheur HTTP
- `queueTrigger` : déclencheur Queue Storage
- `Azurite` : émulateur local pour `Queue Storage` et `Table Storage`
- `Azure Functions Core Tools` : exécution locale du runtime

Flux d'exécution :

```text
Client HTTP -> httpTrigger -> Queue Storage (messages) -> queueTrigger -> Table Storage (Messages)
```

### Rôle des fonctions

#### `httpTrigger`

- reçoit une requête `GET` ou `POST`
- lit les données reçues
- construit un message simple
- publie ce message dans la queue `messages`

Cette fonction est stateless et ne contient pas de logique métier complexe.

#### `queueTrigger`

- se déclenche à l'arrivée d'un message dans la queue `messages`
- lit le contenu du message
- crée une entité dans la table `Messages`

Cette fonction est indépendante de la fonction HTTP et communique uniquement via les bindings Azure.

## Prérequis

### 1. Visual Studio Code

Installer Visual Studio Code et les extensions suivantes :

- Azure Functions
- Azure Tools
- Azurite

### 2. Runtime de développement

Installer Node.js puis vérifier l'installation :

```bash
node --version
```

### 3. Azure Functions Core Tools

Installer Azure Functions Core Tools puis vérifier :

```bash
func --version
```

### 4. Azurite

Lancer Azurite via l'extension VS Code ou en ligne de commande, puis vérifier que les logs indiquent que :

- le service `Queue` est actif
- le service `Table` est actif

## Installation locale

1. Cloner le dépôt
2. Installer les dépendances :

```bash
npm install
```

3. Vérifier que le fichier `local.settings.json` existe à la racine du projet
4. Vérifier que `AzureWebJobsStorage` pointe vers l'émulateur local Azurite

Exemple de configuration locale :

```json
{
  "IsEncrypted": false,
  "Values": {
    "AzureWebJobsStorage": "UseDevelopmentStorage=true",
    "FUNCTIONS_WORKER_RUNTIME": "node"
  }
}
```

## Lancement en local

1. Démarrer Azurite
2. Lancer le runtime Azure Functions :

```bash
npm start
```

ou :

```bash
func start
```

3. Vérifier dans les logs que les fonctions `httpTrigger` et `queueTrigger` ont bien été chargées sans erreur

## Validation du scénario

### 1. Appel HTTP

Envoyer une requête vers l'endpoint local de la fonction HTTP.

Exemple :

```bash
curl -X POST http://localhost:7071/api/httpTrigger \
  -H "Content-Type: application/json" \
  -d '{"message":"Bonjour"}'
```

### 2. Publication dans la queue

La fonction `httpTrigger` publie un message dans la queue `messages`.

### 3. Écriture dans la table

La fonction `queueTrigger` récupère le message et l'écrit dans la table `Messages`.

### 4. Vérification des logs

Contrôler les logs du runtime pour confirmer :

- la réception de la requête HTTP
- l'ajout du message dans la queue
- l'insertion de l'entité dans Table Storage

## Structure du projet

```text
.
├── host.json
├── package.json
├── src
│   └── functions
│       ├── httpTrigger.js
│       └── queueTrigger.js
└── README.md
```

## Détails d'implémentation

- La queue utilisée est `messages`
- La table utilisée est `Messages`
- Le compte de stockage local est celui d'Azurite via `UseDevelopmentStorage=true`
- La fonction queue utilise le SDK `@azure/data-tables` pour écrire dans la table

## Remarques

- Le projet est prévu pour un environnement de développement local.
- Pour un déploiement Azure réel, il faudra remplacer la configuration locale par un compte de stockage Azure et adapter les secrets d'environnement.

