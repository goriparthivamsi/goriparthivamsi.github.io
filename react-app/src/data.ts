/** Content transcribed verbatim from the original static site (index.html). */

export type Seg = string | { b: string };

export interface Role {
  company: string;
  title: string;
  start: { datetime: string; label: string };
  end: { datetime: string; label: string };
  note?: string;
  bullets: Seg[][];
}

export const roles: Role[] = [
  {
    company: "Centene Corporation / Innova Solutions",
    title: "Senior Site Reliability Engineer",
    start: { datetime: "2025-02", label: "Feb 2025" },
    end: { datetime: "2026-09", label: "Sep 2026" },
    note: "Contract",
    bullets: [
      ["Designed enterprise GitLab CI/CD pipelines to automate multi-account AWS resource provisioning using Terraform."],
      ["Built custom Python packages for cross-account, cross-region DynamoDB backup replication, table synchronization, and granular restore."],
      ["Authored Python discovery scripts that extract existing cloud resources and auto-generate standardized Terraform HCL templates."],
      ["Deployed Rancher management clusters; created parameterized Helm charts for microservices and NGINX Ingress on Amazon EKS."],
      ["Ran a PoC for AWS Application Recovery Controller (ARC) to automate multi-region DR routing and standby-region orchestration."],
    ],
  },
  {
    company: "Wells Fargo",
    title: "Senior Cloud Operations Specialist",
    start: { datetime: "2024-10", label: "Oct 2024" },
    end: { datetime: "2025-01", label: "Jan 2025" },
    note: "Contract",
    bullets: [
      ["Led greenfield Pivotal Cloud Foundry (PCF) deployment — Ops Manager, BOSH Director, foundational tiles."],
      ["Automated platform patching, upgrades, and health checks with Concourse CI/CD, cutting manual effort by ", { b: "40%" }, "."],
      ["Maintained Tanzu Kubernetes Grid (TKGI) clusters with strict RBAC and automated node health monitoring — 99.9% uptime for core financial services."],
      ["Automated Redis Enterprise backup and failover, reducing potential DR recovery downtime by ", { b: "70%" }, "."],
    ],
  },
  {
    company: "Charles Schwab & Co.",
    title: "Senior Site Reliability Engineer",
    start: { datetime: "2021-11", label: "Nov 2021" },
    end: { datetime: "2024-10", label: "Oct 2024" },
    bullets: [
      ["Managed large-scale Amazon EKS clusters supporting mission-critical trading workloads."],
      ["Created reusable Terraform modules (EKS, IAM, EMR) governed across business units with Terraform Workspaces."],
      ["Pioneered Chaos Engineering with Chaos Monkey in AWS and Kubernetes, reducing downtime by ", { b: "15%" }, "."],
      ["Architected cross-account/cross-region backup and restore pipelines for DynamoDB and RDS; automated multi-region failovers with AWS ARC, significantly reducing MTTR."],
      ["Integrated ECS workloads with OpenTelemetry collectors streaming traces and metrics to Amazon Managed Grafana and AWS X-Ray."],
    ],
  },
  {
    company: "Cambridge Mobile Telematics",
    title: "Site Reliability Engineer",
    start: { datetime: "2021-06", label: "Jun 2021" },
    end: { datetime: "2021-11", label: "Nov 2021" },
    note: "Cambridge, MA",
    bullets: [
      ["Maintained high availability for a global smartphone telematics platform in an 8-member 24/7 on-call rotation."],
      ["Provisioned ECS, ECR, VPCs, NACLs, and IAM with modular Terraform/CloudFormation; migrated shell-based IAM provisioning to Terraform with zero downtime."],
      ["Built Bitbucket PR-based CI/CD with CodeBuild and CodePipeline; configured PagerDuty–Jira Sev-1 alerting; authored RCAs and runbooks."],
    ],
  },
  {
    company: "The Vanguard Group",
    title: "Cloud Operations Specialist",
    start: { datetime: "2020-01", label: "Jan 2020" },
    end: { datetime: "2021-06", label: "Jun 2021" },
    note: "Malvern, PA",
    bullets: [
      ["AWS SME supporting 32 enterprise application foundations across 4 AWS regions."],
      ["Built TLS/SSL certificate lifecycle automation with ACM, Secrets Manager, and KMS, reducing manual effort by ", { b: "60%" }, "."],
      ["Enforced AWS Organizations, SCPs, and Config compliance; tuned EKS requests/limits to mitigate API throttling at peak market hours."],
    ],
  },
  {
    company: "Ford Motor Company",
    title: "Azure Cloud Engineer",
    start: { datetime: "2017-09", label: "Sep 2017" },
    end: { datetime: "2019-12", label: "Dec 2019" },
    note: "Dearborn, MI",
    bullets: [
      ["Provisioned enterprise Azure infrastructure for manufacturing and connected-vehicle platforms across US and China regions."],
      ["Built Azure DevOps CI/CD pipelines with ARM Templates and Terraform; deployed PCF foundations and AKS clusters."],
      ["Cut monthly enterprise cloud spend by ", { b: "20%" }, " via Azure Cost Management and governance; implemented Azure Site Recovery failover workflows."],
    ],
  },
  {
    company: "Yaska Technologies and Infocare Softech",
    title: "Earlier roles",
    start: { datetime: "2012", label: "2012" },
    end: { datetime: "2015", label: "2015" },
    note: "Hyderabad, India",
    bullets: [
      [{ b: "DevOps Engineer — Yaska Technologies" }, " (2014–2015): CI/CD with GitHub Actions, GitLab CI and CodePipeline; enterprise VPC/Transit Gateway topologies in Terraform; Route 53 multi-region resilience."],
      [{ b: "Java Developer — Infocare Softech" }, " (2012–2014): Java web applications with Servlets, JSP and Spring; SOAP/REST services; Maven/Ant/Jenkins build automation."],
    ],
  },
];

export const skills: { group: string; items: string }[] = [
  { group: "Cloud platforms", items: "AWS, Google Cloud, Microsoft Azure" },
  { group: "Containers and Kubernetes", items: "Kubernetes, Amazon EKS, TKGI, Tanzu, Docker, Amazon ECS, Rancher, Helm" },
  { group: "Infrastructure as code", items: "Terraform, CloudFormation, ARM Templates, BOSH, Ansible" },
  { group: "CI/CD", items: "GitLab CI/CD, Jenkins, GitHub Actions, AWS CodePipeline, Concourse" },
  { group: "Observability", items: "Prometheus, Grafana, OpenTelemetry, Dynatrace, Datadog, Splunk, ELK, AWS X-Ray" },
  { group: "Languages", items: "Python, Bash, Go, JavaScript, Java, Ruby, Groovy" },
  { group: "Networking, security, and DR", items: "VPC / Transit Gateway, Route 53, IAM, HashiCorp Vault, ACM / KMS, Chaos Monkey, AWS FIS, AWS ARC" },
  { group: "Databases", items: "Aurora PostgreSQL, DynamoDB, MongoDB, MySQL, Redis Enterprise" },
];

export const navLinks = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];

export const EMAIL = "vamdev620@gmail.com";
