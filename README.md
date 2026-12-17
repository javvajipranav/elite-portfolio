# JAVVAJI PRANAV — Personal Developer Portfolio

A completely static, responsive, dark-themed personal portfolio built with **HTML5**, **CSS3**, and **Vanilla JavaScript**—ready for direct deployment on **Vercel** with zero build steps.

## Project Structure

```text
elite-portfolio/
├── index.html
├── css/
│   ├── style.css
│   └── responsive.css
├── js/
│   ├── main.js
│   └── animations.js
├── assets/
│   ├── images/
│   │   ├── profile.jpg
│   │   ├── project-placeholder-1.svg
│   │   ├── project-placeholder-2.svg
│   │   └── project-placeholder-3.svg
│   ├── icons/
│   │   └── favicon.svg
│   └── resume/
│       ├── Javvaji_Pranav_Resume.pdf
│       └── README.txt
└── README.md
```

## Updating Editable Placeholders

Search `index.html` for `EDITABLE` comments to customize placeholders cleanly:

1. **Email Address**: Currently set to `javvajibhargavram@gmail.com` in the Hero, Contact channels, and `js/main.js` (`TARGET_EMAIL`).
2. **Resume PDF**: Replace `assets/resume/Javvaji_Pranav_Resume.pdf` with your actual resume PDF while keeping the same filename.
3. **CGPA**: Update `[Pending — Editable]` in the Education section (`#education`) once your first-year CGPA is published.
4. **Technical Skills (`#skills`)**: Replace `<span class="skill-slot is-placeholder">...</span>` with `<span class="skill-chip">Skill Name</span>` as you confirm each skill.
5. **Featured Projects (`#projects`)**: Update project titles, problem statements, descriptions, technology tags, thumbnails (`assets/images/`), and GitHub/Live Demo links when projects are ready.
6. **Experience & Achievements (`#achievements`)**: Populate Internships, Certifications, Hackathons, or Extracurriculars—or add the HTML `hidden` attribute to any empty card you want hidden.

## Running Locally

Open `index.html` via any static HTTP server:

```bash
npx serve .
# or
py -m http.server 8080
```

Then visit `http://localhost:8080`.

## Deploying on Vercel

1. Push this repository to GitHub (`https://github.com/javvajipranav/portfolio.git`).
2. Import the repository in [Vercel](https://vercel.com/).
3. Keep **Framework Preset** as `Other`, **Build Command** empty, and **Output Directory** as `.` (root).
4. Click **Deploy**.
