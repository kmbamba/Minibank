# Guide de Contribution

Merci de votre intérêt pour contribuer à MiniBank ! 🎉

## Comment Contribuer

### 1. Fork le Projet

Cliquez sur le bouton "Fork" en haut à droite de la page GitHub.

### 2. Cloner votre Fork

```bash
git clone https://github.com/votre-username/minibank.git
cd minibank
```

### 3. Créer une Branche

```bash
git checkout -b feature/ma-nouvelle-fonctionnalite
```

### 4. Faire vos Modifications

- Suivez les conventions de code existantes
- Ajoutez des tests si nécessaire
- Mettez à jour la documentation

### 5. Commit vos Changements

```bash
git add .
git commit -m "feat: ajouter une nouvelle fonctionnalité"
```

**Convention de commit :**
- `feat:` Nouvelle fonctionnalité
- `fix:` Correction de bug
- `docs:` Documentation
- `style:` Formatage
- `refactor:` Refactoring
- `test:` Tests
- `chore:` Maintenance

### 6. Push vers votre Fork

```bash
git push origin feature/ma-nouvelle-fonctionnalite
```

### 7. Créer une Pull Request

Allez sur GitHub et créez une Pull Request depuis votre branche vers `main`.

## Standards de Code

### JavaScript/React
- Utiliser ES6+
- Suivre les règles ESLint
- Nommer les composants en PascalCase
- Nommer les fonctions en camelCase

### CSS/Tailwind
- Utiliser Tailwind CSS autant que possible
- Éviter les styles inline sauf nécessaire
- Suivre le système de design existant

### Git
- Commits atomiques et descriptifs
- Branches nommées clairement
- Pas de commits directs sur `main`

## Tests

Avant de soumettre une PR :

```bash
# Backend
cd backend
npm test

# Frontend
cd frontend
npm test
```

## Questions ?

N'hésitez pas à ouvrir une issue pour toute question !

Merci de contribuer ! 🙏
