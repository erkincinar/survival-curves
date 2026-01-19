# Survival Analysis & Curves Application

A client-side web application for performing survival analysis and generating Kaplan-Meier curves with advanced graph options from patient data.

## Getting Started Locally

To run this application on your local machine:

1.  **Install Node.js**: Ensure you have Node.js installed.
2.  **Install Dependencies**: Run the following command in the project root:
    ```bash
    npm install
    ```
3.  **Start the Server**:
    ```bash
    npm start
    ```
    This will serve the application at `http://127.0.0.1:8080` (or another available port).

## Deployment Instructions

This is a static web application (HTML/CSS/JS) with no build step required. You can deploy it easily to any static hosting provider.

### Option 1: Netlify (Drag & Drop) - Easiest

1.  Go to [Netlify Drop](https://app.netlify.com/drop).
2.  Drag and drop the **entire project folder** into the upload area.
3.  Netlify will automatically deploy your site and give you a URL.
4.  (Optional) Sign up/Log in to claim the site and customize the domain.

### Option 2: Vercel

1.  Install the Vercel CLI: `npm i -g vercel` (or use the web dashboard).
2.  Run `vercel` in the project directory.
3.  Follow the prompts. Use default settings (no build command needed, output directory is root `./`).

### Option 3: GitHub Pages

1.  Push this code to a GitHub repository.
2.  Go to **Settings** > **Pages**.
3.  Under **Source**, select `Deploy from a branch`.
4.  Select your main branch (e.g., `main` or `master`) and the root folder `/`.
5.  Click **Save**. Your site will be live at `https://<username>.github.io/<repo-name>/`.
