# Moodle Client Desktop

Application desktop permettant de faire tourner une application Moodle (Laravel) en local, sans connexion internet, comme un serveur WAMP.

---

## Prérequis

Avant de lancer le projet, assure-toi d'avoir installé :

- [Node.js](https://nodejs.org/) (version 18 ou supérieure)
- [Git](https://git-scm.com/)

---

## Installation et lancement

**1. Cloner le projet**

```bash
git clone https://github.com/ton-username/moodle-client-desktop.git
cd moodle-client-desktop
```

**2. Installer les dépendances**

```bash
npm install
```

**3. Lancer l'application**

```bash
npm start
```

---

## Utilisation

Au premier lancement :

1. Clique sur **Choisir le dossier d'installation** et sélectionne où tu veux installer l'application
2. Clique sur **Installer** et attends la fin de l'installation
3. Clique sur **Démarrer l'application** pour lancer Moodle sur `http://127.0.0.1:8000`
4. Pour arrêter, clique sur **Arrêter l'application**

Aux lancements suivants, l'application se souvient du dossier choisi, tu peux directement démarrer.

---

## Remarque

Ce projet est en cours de développement. Certaines fonctionnalités (installation automatique de PHP, MySQL, migrations Laravel) seront complétées prochainement.
