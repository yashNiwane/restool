export interface Resume {
    personalInfo: {
        fullName: string;
        email: string;
        phone: string;
        location: string;
        linkedin: string;
        website: string;
        summary: string;
        photoUrl?: string;
    };
    experience: {
        company: string;
        position: string;
        startDate: string;
        endDate: string;
        location: string;
        description: string[];
    }[];
    education: {
        institution: string;
        degree: string;
        fieldOfStudy: string;
        startDate: string;
        endDate: string;
    }[];
    skills: {
        category: string;
        items: string[];
    }[];
    projects: {
        name: string;
        description: string;
        technologies: string[];
        link: string;
    }[];
}
