from __future__ import annotations

from .models import Agent, AgentStatus


AGENTS: list[Agent] = [
    Agent(
        id="ceo",
        name="Avery Shah",
        role="CEO",
        status=AgentStatus.idle,
        role_description="Understands the business request, sets company objectives, delegates work, and presents the final result to the human user.",
        responsibilities=[
            "Clarify the strategic goal",
            "Create company objectives",
            "Coordinate execution",
            "Communicate final outcomes",
        ],
    ),
    Agent(
        id="pm",
        name="Mira Kapoor",
        role="Product Manager",
        status=AgentStatus.idle,
        role_description="Turns the product idea into requirements, user stories, scope decisions, and acceptance criteria.",
        responsibilities=[
            "Define MVP requirements",
            "Prioritize features",
            "Write the PRD",
            "Route product changes",
        ],
    ),
    Agent(
        id="architect",
        name="Noah Iyer",
        role="Software Architect",
        status=AgentStatus.idle,
        role_description="Chooses the system design, services, event flows, and technical tradeoffs for the proposed product.",
        responsibilities=[
            "Design architecture",
            "Select stack",
            "Define service boundaries",
            "Identify scaling risks",
        ],
    ),
    Agent(
        id="backend",
        name="Rhea Menon",
        role="Backend Engineer",
        status=AgentStatus.idle,
        role_description="Designs APIs, data models, workflows, and implementation sequencing for backend systems.",
        responsibilities=[
            "Define API contracts",
            "Model data storage",
            "Plan background jobs",
            "Document integration points",
        ],
    ),
    Agent(
        id="frontend",
        name="Kabir Rao",
        role="Frontend Engineer",
        status=AgentStatus.idle,
        role_description="Designs the interface structure, screens, components, and realtime UX needed by the product.",
        responsibilities=[
            "Plan pages and components",
            "Design state flows",
            "Specify responsive behavior",
            "Document UI risks",
        ],
    ),
    Agent(
        id="qa",
        name="Sara Thomas",
        role="QA Engineer",
        status=AgentStatus.idle,
        role_description="Reviews plans and creates test scenarios, acceptance coverage, and risk-based validation strategy.",
        responsibilities=[
            "Create test cases",
            "Review edge cases",
            "Identify quality risks",
            "Define release checks",
        ],
    ),
    Agent(
        id="security",
        name="Dev Patel",
        role="Security Engineer",
        status=AgentStatus.idle,
        role_description="Reviews architecture and implementation plans for abuse cases, privacy gaps, and security controls.",
        responsibilities=[
            "Threat model core flows",
            "Review data handling",
            "Recommend controls",
            "Create security checklist",
        ],
    ),
]


ORG_EDGES = [
    ("ceo", "pm"),
    ("pm", "architect"),
    ("architect", "backend"),
    ("architect", "frontend"),
    ("backend", "qa"),
    ("frontend", "qa"),
    ("architect", "security"),
]
