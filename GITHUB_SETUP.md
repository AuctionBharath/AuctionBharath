# Push this repo to GitHub

## 1. Create a new repository on GitHub

- Go to [https://github.com/new](https://github.com/new)
- Repository name: e.g. `auction-bharat` or `Aution-Properties-bank`
- Leave "Initialize with README" **unchecked** (you already have code)
- Create the repository

## 2. Add GitHub as remote and push

Replace `YOUR_USERNAME` and `YOUR_REPO` with your GitHub username and repo name:

```bash
cd "c:\Users\ADMIN\Desktop\Aution Properties bank"

git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

Or with SSH:

```bash
git remote add origin git@github.com:YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

## 3. If you need to sign in

- **HTTPS:** Git may prompt for username and password. Use a [Personal Access Token](https://github.com/settings/tokens) as the password.
- **SSH:** Ensure your SSH key is added to GitHub: [SSH keys](https://github.com/settings/keys).

After pushing, you can remove this file or keep it for reference.
