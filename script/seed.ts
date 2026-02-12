import "dotenv/config";
import { db } from "../server/db";
import { skills, jobRoles, jobRoleSkills } from "../shared/schema";
import { eq, and } from "drizzle-orm";

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL is missing. Please ensure .env is present in project root and contains DATABASE_URL."
  );
}

const rolesData = [
  {
    title: "Frontend Developer",
    skills: [
      "HTML", "CSS", "JavaScript", "React", "Angular", "Vue",
      "Tailwind", "Bootstrap", "Responsive Design",
      "Browser Debugging", "API Integration", "Git"
    ]
  },
  {
    title: "Backend Developer",
    skills: [
      "Node.js", "Java", "Python", "Go", "C#", "Express",
      "Spring Boot", "Django", "REST APIs", "GraphQL",
      "Database Design", "Authentication", "Authorization",
      "Caching", "Testing", "Git"
    ]
  },
  {
    title: "Full Stack Developer",
    skills: [
      "React", "Node.js", "API Design",
      "Database Handling", "Deployment", "System Design"
    ]
  },
  {
    title: "Mobile App Developer",
    skills: [
      "Android (Kotlin)", "Android (Java)", "iOS (Swift)",
      "Flutter", "React Native", "Mobile UI Patterns",
      "App Performance", "App Deployment"
    ]
  },
  {
    title: "Cloud Engineer",
    skills: [
      "AWS", "Azure", "GCP", "IAM",
      "Terraform", "CloudFormation",
      "Monitoring Tools", "Networking"
    ]
  },
  {
    title: "DevOps Engineer",
    skills: [
      "CI/CD", "Docker", "Kubernetes",
      "Jenkins", "GitHub Actions",
      "Linux", "Shell Scripting",
      "Infrastructure as Code"
    ]
  },
  {
    title: "Data Analyst",
    skills: [
      "SQL", "Excel", "Power BI",
      "Tableau", "Python", "Data Cleaning",
      "Statistics", "Data Visualization"
    ]
  },
  {
    title: "Data Scientist",
    skills: [
      "Python", "R", "Machine Learning",
      "Deep Learning", "Pandas", "NumPy",
      "Scikit-Learn", "TensorFlow",
      "Model Evaluation"
    ]
  },
  {
    title: "Machine Learning Engineer",
    skills: [
      "Python", "TensorFlow", "PyTorch",
      "Model Deployment", "Feature Engineering",
      "Data Pipelines", "MLOps"
    ]
  },
  {
    title: "AI Engineer",
    skills: [
      "LLMs", "Prompt Engineering",
      "NLP", "Computer Vision",
      "OpenAI API", "Vector Databases"
    ]
  },
  {
    title: "Cyber Security Analyst",
    skills: [
      "Network Security", "Penetration Testing",
      "Ethical Hacking", "Firewalls",
      "SIEM Tools", "Risk Assessment"
    ]
  },
  {
    title: "UI/UX Designer",
    skills: [
      "Figma", "Adobe XD", "Wireframing",
      "Prototyping", "User Research",
      "Design Systems"
    ]
  },
  {
    title: "QA Engineer",
    skills: [
      "Manual Testing", "Automation Testing",
      "Selenium", "Cypress",
      "Test Case Design", "Bug Tracking"
    ]
  },
  {
    title: "Database Administrator",
    skills: [
      "PostgreSQL", "MySQL", "MongoDB",
      "Performance Tuning", "Backup & Recovery",
      "Indexing", "Query Optimization"
    ]
  },
  {
    title: "System Administrator",
    skills: [
      "Linux", "Windows Server",
      "Networking", "Server Maintenance",
      "Shell Scripting", "Monitoring"
    ]
  },
  {
    title: "Blockchain Developer",
    skills: [
      "Solidity", "Ethereum",
      "Smart Contracts", "Web3.js",
      "Cryptography"
    ]
  },
  {
    title: "Game Developer",
    skills: [
      "Unity", "Unreal Engine",
      "C#", "C++",
      "Game Physics", "3D Modeling"
    ]
  },
  {
    title: "Product Manager",
    skills: [
      "Requirement Gathering",
      "Agile", "Scrum",
      "Roadmapping", "Stakeholder Management"
    ]
  },
  {
    title: "Business Analyst",
    skills: [
      "Requirement Analysis",
      "SQL", "Documentation",
      "Process Modeling",
      "Stakeholder Communication"
    ]
  },
  {
    title: "Technical Support Engineer",
    skills: [
      "Troubleshooting",
      "Customer Support",
      "Networking Basics",
      "System Debugging"
    ]
  }
];


async function seedRolesAndSkills() {
  console.log("Seeding started...");

  for (const role of rolesData) {
    // 🔹 Check Role
    const existingRole = await db
      .select()
      .from(jobRoles)
      .where(eq(jobRoles.title, role.title))
      .limit(1);

    let roleId: number;

    if (existingRole.length > 0) {
      roleId = existingRole[0].id;
    } else {
      const inserted = await db
        .insert(jobRoles)
        .values({
          title: role.title,
          description: role.title
        })
        .returning({ id: jobRoles.id });

      roleId = inserted[0].id;
    }

    // 🔹 Loop Skills
    for (const skillName of role.skills) {
      const existingSkill = await db
        .select()
        .from(skills)
        .where(eq(skills.name, skillName))
        .limit(1);

      let skillId: number;

      if (existingSkill.length > 0) {
        skillId = existingSkill[0].id;
      } else {
        const inserted = await db
          .insert(skills)
          .values({
            name: skillName,
            category: "Technical"
          })
          .returning({ id: skills.id });

        skillId = inserted[0].id;
      }

      // 🔹 Role-Skill Mapping
      const existingMapping = await db
        .select()
        .from(jobRoleSkills)
        .where(
          and(
            eq(jobRoleSkills.jobRoleId, roleId),
            eq(jobRoleSkills.skillId, skillId)
          )
        )
        .limit(1);

      if (existingMapping.length === 0) {
        await db.insert(jobRoleSkills).values({
          jobRoleId: roleId,
          skillId,
          requiredProficiency: "Beginner"
        });
      }
    }
  }

  console.log("Seeding completed successfully.");
}

// ✅ ESM Safe Execution
seedRolesAndSkills()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seeding failed:", err);
    process.exit(1);
  });
