import { supabase } from '../lib/supabase';

export interface ErrorTag {
  id: string;
  tag: 'grammar' | 'omission' | 'word choice' | 'register';
  description: string;
  text: string; // The text in the translation that has the error
  offset: number; // Simulated character position
  length: number;
  correction?: string; // Suggested correct phrasing
}

export interface ToneCheck {
  sourceTone: 'formal' | 'casual' | 'neutral';
  targetTone: 'formal' | 'casual' | 'neutral';
  match: boolean;
  notes: string;
}

export interface Evaluation {
  id: string;
  sourceText: string;
  translatedText: string;
  languagePair: string; // e.g. "en-es", "en-ar", "en-de", "en-ja"
  domain: 'Medical' | 'Legal' | 'Technical' | 'Marketing' | 'General';
  engine: 'Google Translate' | 'DeepL' | 'Systran' | 'Gemini' | 'Custom MT';
  bleu: number;
  fluency: number; // 1-10
  adequacy: number; // 1-10
  errors: ErrorTag[];
  toneCheck: ToneCheck;
  verdict: string;
  createdAt: string;
  userEmail: string;
  glossary?: string[];
}

export interface User {
  email: string;
  name: string;
  role: 'Admin' | 'QA Analyst' | 'Language Manager' | 'Translator';
  defaultLanguagePair: string;
  defaultDomain: 'Medical' | 'Legal' | 'Technical' | 'Marketing' | 'General';
  emailNotifications: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  thinking?: string[];
  timestamp: string;
}

// Pre-seeded evaluations to give the dashboard and analytics depth on first load
const PRE_SEEDED_EVALUATIONS: Evaluation[] = [
  {
    id: 'eval-1',
    sourceText: 'The patient was admitted with symptoms of acute myocardial infarction and received emergency angioplasty.',
    translatedText: 'El paciente fue admitido con síntomas de juicio de miocardio agudo y recibió juicio clínico de emergencia.',
    languagePair: 'English ➔ Spanish',
    domain: 'Medical',
    engine: 'Google Translate',
    bleu: 64,
    fluency: 7,
    adequacy: 5,
    errors: [
      {
        id: 'err-1',
        tag: 'word choice',
        description: '"Juicio de miocardio" is incorrect. The medical term for myocardial infarction is "infarto de miocardio". "Juicio" means trial/judgment.',
        text: 'juicio de miocardio',
        offset: 30,
        length: 19
      },
      {
        id: 'err-2',
        tag: 'word choice',
        description: '"Juicio clínico" refers to clinical judgment, whereas the source text implies a clinical/emergency procedure (angioplasty). The term "angioplastia" was translated incorrectly or omitted.',
        text: 'juicio clínico de emergencia',
        offset: 61,
        length: 28
      }
    ],
    toneCheck: {
      sourceTone: 'formal',
      targetTone: 'formal',
      match: true,
      notes: 'Both source and translation maintain an objective, clinical register.'
    },
    verdict: 'CRITICAL ERROR: Severe terminology errors in a Medical document. Using legal terminology ("juicio") instead of medical terms ("infarto", "angioplastia") renders this translation highly dangerous for clinical use. Manual correction required immediately.',
    createdAt: '2026-06-25T10:15:00Z',
    userEmail: 'manager@example.com'
  },
  {
    id: 'eval-2',
    sourceText: 'You must return the signed agreement within five business days, otherwise the offer is void.',
    translatedText: 'Du musst den unterschriebenen Vertrag innerhalb von fünf Werktagen zurücksenden, sonst ist das Angebot ungültig.',
    languagePair: 'English ➔ German',
    domain: 'Legal',
    engine: 'DeepL',
    bleu: 88,
    fluency: 9,
    adequacy: 9,
    errors: [
      {
        id: 'err-3',
        tag: 'register',
        description: 'Used casual address "Du musst" instead of formal legal address "Sie müssen". Legal documents require formal pronouns in German.',
        text: 'Du musst',
        offset: 0,
        length: 8
      }
    ],
    toneCheck: {
      sourceTone: 'formal',
      targetTone: 'casual',
      match: false,
      notes: 'Source is a formal contract clause, but the translation uses informal German pronouns ("Du" and corresponding verb inflection).'
    },
    verdict: 'REGISTER MISMATCH: The translation is grammatically correct and translates the message accurately, but uses the informal address ("Du" instead of "Sie"). This violates standard German legal translation guidelines. Correct "Du musst" to "Sie müssen".',
    createdAt: '2026-06-26T14:30:00Z',
    userEmail: 'manager@example.com'
  },
  {
    id: 'eval-3',
    sourceText: 'Please refer to the technical manual for instructions on grounding the electrical generator before operations.',
    translatedText: 'يرجى مراجعة الكتالوج الفني قبل التشغيل.',
    languagePair: 'English ➔ Arabic',
    domain: 'Technical',
    engine: 'Google Translate',
    bleu: 45,
    fluency: 8,
    adequacy: 4,
    errors: [
      {
        id: 'err-4',
        tag: 'omission',
        description: 'The phrase "instructions on grounding the electrical generator" is completely omitted from the translation.',
        text: 'قبل التشغيل',
        offset: 21,
        length: 11
      }
    ],
    toneCheck: {
      sourceTone: 'formal',
      targetTone: 'formal',
      match: true,
      notes: 'Tone is formal and instructional.'
    },
    verdict: 'HIGH RISK: Omission of critical safety instructions. The text regarding "grounding the electrical generator" was omitted, which could lead to physical hazard. Re-translate this block immediately.',
    createdAt: '2026-06-27T09:12:00Z',
    userEmail: 'manager@example.com'
  },
  {
    id: 'eval-4',
    sourceText: 'Introducing our next-generation software: it is fast, simple, and makes your life infinitely easier.',
    translatedText: 'نقدم لكم الجيل الجديد من برنامجنا: إنه سريع، وبسيط، وبيخلي حياتك أسهل بكتير.',
    languagePair: 'English ➔ Arabic',
    domain: 'Marketing',
    engine: 'Systran',
    bleu: 70,
    fluency: 6,
    adequacy: 8,
    errors: [
      {
        id: 'err-5',
        tag: 'register',
        description: 'Switched midway from Modern Standard Arabic ("نقدم لكم الجيل الجديد...") to informal Egyptian colloquial Arabic ("بيخلي حياتك أسهل بكتير"). Marketing documents should retain MSA or stick to one dialect.',
        text: 'بيخلي حياتك أسهل بكتير',
        offset: 44,
        length: 22
      }
    ],
    toneCheck: {
      sourceTone: 'casual',
      targetTone: 'casual',
      match: true,
      notes: 'Both texts adopt a friendly marketing posture, but the translation is dialectally inconsistent.'
    },
    verdict: 'DIALECT CONFLATION: The translation mixes standard and colloquial registers. For Qualingo clients, a standardized MSA formulation like "ويجعل حياتك أسهل بكثير" is preferred for corporate marketing consistency.',
    createdAt: '2026-06-28T11:45:00Z',
    userEmail: 'manager@example.com'
  },
  {
    id: 'eval-5',
    sourceText: 'Ensure the safety locks are engaged before lifting the platform.',
    translatedText: 'Plattform anheben, nachdem sichergestellt wurde, dass Riegel zu.',
    languagePair: 'English ➔ German',
    domain: 'Technical',
    engine: 'DeepL',
    bleu: 75,
    fluency: 5,
    adequacy: 8,
    errors: [
      {
        id: 'err-6',
        tag: 'grammar',
        description: 'Incomplete sentence structure and informal phrasing ("Riegel zu"). Technical manuals require precise, command-form or passive constructions ("dass die Sicherheitsverriegelungen eingerastet sind").',
        text: 'Riegel zu',
        offset: 52,
        length: 9
      }
    ],
    toneCheck: {
      sourceTone: 'formal',
      targetTone: 'casual',
      match: false,
      notes: 'Source is a formal imperative instruction; the target is heavily abbreviated and sounds casual/colloquial.'
    },
    verdict: 'GRAMMAR & REGISTER ISSUE: The translation uses telegraphic style ("Riegel zu") which is inappropriate for technical documentation guidelines. Change to: "Stellen Sie sicher, dass die Sicherheitsverriegelungen eingerastet sind, bevor Sie die Plattform anheben."',
    createdAt: '2026-06-29T16:00:00Z',
    userEmail: 'manager@example.com'
  }
];

const PRE_SEEDED_USERS: User[] = [];

export class MockDb {
  private static init() {
    if (!localStorage.getItem('qualingo_evaluations')) {
      localStorage.setItem('qualingo_evaluations', JSON.stringify(PRE_SEEDED_EVALUATIONS));
    }
    
    const existingUsersStr = localStorage.getItem('qualingo_users');
    if (existingUsersStr) {
      const users: User[] = JSON.parse(existingUsersStr);
      const filtered = users.filter(u => 
        u.email !== 'manager@example.com' && 
        u.email !== 'qa.analyst@example.com' && 
        u.email !== 'translator@example.com'
      );
      localStorage.setItem('qualingo_users', JSON.stringify(filtered));
    } else {
      localStorage.setItem('qualingo_users', JSON.stringify(PRE_SEEDED_USERS));
    }
  }

  // Auth Operations
  static async login(email: string, password_raw: string): Promise<User> {
    this.init();
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: password_raw
      });
      if (error) throw error;

      if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('email', email)
          .single();
        
        if (profile) {
          const user: User = {
            email: profile.email,
            name: profile.name,
            role: profile.role as any || 'QA Analyst',
            defaultLanguagePair: profile.default_language_pair,
            defaultDomain: profile.default_domain,
            emailNotifications: profile.email_notifications
          };
          localStorage.setItem('qualingo_session', JSON.stringify(user));
          return user;
        } else {
          // Auto-provision profile on Auth success
          const newUser: User = {
            email: email,
            name: email.split('@')[0].replace('.', ' ').replace(/\b\w/g, c => c.toUpperCase()),
            role: 'QA Analyst',
            defaultLanguagePair: 'English ➔ Spanish',
            defaultDomain: 'General',
            emailNotifications: true
          };
          await supabase.from('profiles').insert({
            id: data.user.id,
            email: newUser.email,
            name: newUser.name,
            role: newUser.role,
            default_language_pair: newUser.defaultLanguagePair,
            default_domain: newUser.defaultDomain,
            email_notifications: newUser.emailNotifications
          });
          localStorage.setItem('qualingo_session', JSON.stringify(newUser));
          return newUser;
        }
      }
    } catch (err: any) {
      console.warn("Supabase login failed, checking fallback eligibility:", err);
      // If it's a standard authentication rejection, do not fall back. Throw the error directly!
      const isAuthError = err && (
        err.status === 400 || 
        err.status === 422 || 
        err.message === 'Invalid login credentials' || 
        err.message?.toLowerCase().includes('credential') || 
        err.message?.toLowerCase().includes('email') ||
        err.message?.toLowerCase().includes('password')
      );
      if (isAuthError) {
        throw err;
      }
    }

    // Local Storage Fallback (only for offline or network connection errors)
    const users: User[] = JSON.parse(localStorage.getItem('qualingo_users') || '[]');
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (user) {
      localStorage.setItem('qualingo_session', JSON.stringify(user));
      return user;
    } else {
      throw new Error("Invalid login credentials. User does not exist.");
    }
  }

  static async signup(email: string, name: string, role: string, password_raw?: string): Promise<User> {
    this.init();
    try {
      const password = password_raw || 'password123';
      const { data, error } = await supabase.auth.signUp({
        email,
        password
      });
      if (error) throw error;

      if (data.user) {
        const newUser: User = {
          email,
          name,
          role: role as any || 'QA Analyst',
          defaultLanguagePair: 'English ➔ Spanish',
          defaultDomain: 'General',
          emailNotifications: true
        };
        
        await supabase.from('profiles').insert({
          id: data.user.id,
          email: newUser.email,
          name: newUser.name,
          role: newUser.role,
          default_language_pair: newUser.defaultLanguagePair,
          default_domain: newUser.defaultDomain,
          email_notifications: newUser.emailNotifications
        });
        
        localStorage.setItem('qualingo_session', JSON.stringify(newUser));
        return newUser;
      }
    } catch (err) {
      console.warn("Supabase signup failed, trying LocalStorage fallback:", err);
    }

    // Local Storage Fallback
    const users: User[] = JSON.parse(localStorage.getItem('qualingo_users') || '[]');
    const existing = users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      localStorage.setItem('qualingo_session', JSON.stringify(existing));
      return existing;
    } else {
      const newUser: User = {
        email,
        name,
        role: role as any || 'QA Analyst',
        defaultLanguagePair: 'English ➔ Spanish',
        defaultDomain: 'General',
        emailNotifications: true
      };
      users.push(newUser);
      localStorage.setItem('qualingo_users', JSON.stringify(users));
      localStorage.setItem('qualingo_session', JSON.stringify(newUser));
      return newUser;
    }
  }

  static async logout(): Promise<void> {
    try {
      await supabase.auth.signOut();
    } catch (err) {
      console.warn("Supabase signout failed:", err);
    }
    localStorage.removeItem('qualingo_session');
  }

  static async getSession(): Promise<User | null> {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session && session.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('email', session.user.email)
          .single();
        
        if (profile) {
          const user: User = {
            email: profile.email,
            name: profile.name,
            role: profile.role as any || 'QA Analyst',
            defaultLanguagePair: profile.default_language_pair,
            defaultDomain: profile.default_domain,
            emailNotifications: profile.email_notifications
          };
          localStorage.setItem('qualingo_session', JSON.stringify(user));
          return user;
        }
      }
    } catch (err) {
      console.warn("Supabase getSession failed, trying LocalStorage fallback:", err);
    }
    
    const session = localStorage.getItem('qualingo_session');
    return session ? JSON.parse(session) : null;
  }

  static async updateProfile(user: User): Promise<User> {
    this.init();
    try {
      const { data: { user: authUser } } = await supabase.auth.getUser();
      if (authUser) {
        await supabase
          .from('profiles')
          .update({
            name: user.name,
            role: user.role,
            default_language_pair: user.defaultLanguagePair,
            default_domain: user.defaultDomain,
            email_notifications: user.emailNotifications
          })
          .eq('email', user.email);
      }
    } catch (err) {
      console.warn("Supabase profile update failed, trying LocalStorage fallback:", err);
    }

    // Local Storage Fallback
    const users: User[] = JSON.parse(localStorage.getItem('qualingo_users') || '[]');
    const index = users.findIndex(u => u.email.toLowerCase() === user.email.toLowerCase());
    if (index !== -1) {
      users[index] = user;
    } else {
      users.push(user);
    }
    localStorage.setItem('qualingo_users', JSON.stringify(users));
    localStorage.setItem('qualingo_session', JSON.stringify(user));
    return user;
  }

  static async getUsers(): Promise<User[]> {
    this.init();
    try {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: true });
      
      if (data && data.length > 0) {
        return data.map(item => ({
          email: item.email,
          name: item.name,
          role: item.role as any || 'QA Analyst',
          defaultLanguagePair: item.default_language_pair,
          defaultDomain: item.default_domain,
          emailNotifications: item.email_notifications
        }));
      }
    } catch (err) {
      console.warn("Supabase getUsers failed, trying LocalStorage fallback:", err);
    }
    return JSON.parse(localStorage.getItem('qualingo_users') || '[]');
  }

  static async addUser(user: User): Promise<void> {
    this.init();
    try {
      await supabase.from('profiles').insert({
        email: user.email,
        name: user.name,
        role: user.role,
        default_language_pair: user.defaultLanguagePair,
        default_domain: user.defaultDomain,
        email_notifications: user.emailNotifications
      });
    } catch (err) {
      console.warn("Supabase addUser failed, trying LocalStorage fallback:", err);
    }

    const users = JSON.parse(localStorage.getItem('qualingo_users') || '[]');
    if (!users.some((u: any) => u.email.toLowerCase() === user.email.toLowerCase())) {
      users.push(user);
      localStorage.setItem('qualingo_users', JSON.stringify(users));
    }
  }

  // Evaluation Operations
  static async getEvaluations(): Promise<Evaluation[]> {
    this.init();
    try {
      const { data } = await supabase
        .from('evaluations')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (data && data.length > 0) {
        return data.map(item => ({
          id: String(item.id),
          sourceText: item.source_text,
          translatedText: item.translated_text,
          languagePair: item.lang_pair || item.language_pair || 'English ➔ Spanish',
          domain: item.domain || 'General',
          engine: item.engine || 'Google Translate',
          bleu: item.bleu || 70,
          fluency: item.fluency || 7,
          adequacy: item.adequacy || 7,
          errors: typeof item.errors === 'string' ? JSON.parse(item.errors) : (item.errors || []),
          toneCheck: typeof item.tone_check === 'string' ? JSON.parse(item.tone_check) : (item.tone_check || { sourceTone: 'neutral', targetTone: 'neutral', match: true, notes: '' }),
          verdict: item.verdict || 'No verdict available',
          createdAt: item.created_at || new Date().toISOString(),
          userEmail: item.user_id || 'anonymous@example.com',
          glossary: item.glossary || []
        }));
      }
    } catch (err) {
      console.warn("Supabase getEvaluations failed, trying LocalStorage fallback:", err);
    }
    return JSON.parse(localStorage.getItem('qualingo_evaluations') || '[]');
  }

  static async addEvaluation(evalData: Omit<Evaluation, 'id' | 'createdAt' | 'userEmail'>): Promise<Evaluation> {
    this.init();
    const session = await this.getSession();
    const userEmail = session ? session.email : 'anonymous@example.com';
    const id = 'eval-' + Date.now();
    const createdAt = new Date().toISOString();

    const newEval: Evaluation = {
      ...evalData,
      id,
      createdAt,
      userEmail
    };

    // 1. Try to insert into Supabase (supporting both altered schema and legacy schema fallbacks)
    try {
      const { error } = await supabase.from('evaluations').insert({
        source_text: evalData.sourceText,
        translated_text: evalData.translatedText,
        bleu: evalData.bleu,
        fluency: evalData.fluency,
        adequacy: evalData.adequacy,
        verdict: evalData.verdict,
        domain: evalData.domain,
        lang_pair: evalData.languagePair,
        engine: evalData.engine,
        errors: JSON.stringify(evalData.errors),
        tone_check: JSON.stringify(evalData.toneCheck),
        user_id: userEmail,
        glossary: evalData.glossary || []
      });

      if (error) {
        console.warn("Full insert failed, trying minimal insert (legacy schema):", error.message);
        // Fallback insert without newly added JSON columns
        const { error: fallbackError } = await supabase.from('evaluations').insert({
          source_text: evalData.sourceText,
          translated_text: evalData.translatedText,
          bleu: evalData.bleu,
          fluency: evalData.fluency,
          adequacy: evalData.adequacy,
          verdict: evalData.verdict,
          domain: evalData.domain,
          lang_pair: evalData.languagePair,
          user_id: userEmail
        });
        if (fallbackError) throw fallbackError;
      }
    } catch (err) {
      console.warn("Supabase insert failed completely, falling back to LocalStorage:", err);
    }

    // 2. Synchronize to local storage
    const evals = JSON.parse(localStorage.getItem('qualingo_evaluations') || '[]');
    evals.unshift(newEval);
    localStorage.setItem('qualingo_evaluations', JSON.stringify(evals));

    return newEval;
  }

  // Run a live evaluation using OpenRouter Gemini API
  static runEvaluation(
    sourceText: string,
    translatedText: string,
    languagePair: string,
    domain: 'Medical' | 'Legal' | 'Technical' | 'Marketing' | 'General',
    engine: 'Google Translate' | 'DeepL' | 'Systran' | 'Gemini' | 'Custom MT' = 'Google Translate',
    glossary: string[] = []
  ): Promise<Evaluation> {
    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;

    if (!apiKey) {
      console.warn("VITE_OPENROUTER_API_KEY is not defined. Falling back to local simulator.");
      return this.runMockEvaluation(sourceText, translatedText, languagePair, domain, engine, glossary);
    }

    return new Promise(async (resolve) => {
      try {
        const systemPrompt = `You are an expert translation quality estimation engine for Qualingo.
Analyze the translation from the source text to the translated text.
Domain: ${domain}
Language pair: ${languagePair}
Translation Engine: ${engine}
${glossary && glossary.length > 0 ? `Glossary (Do Not Translate Terms): ${glossary.join(', ')}` : ''}

Evaluate the translation and return a JSON object with this exact structure:
{
  "bleu": number (0-100, estimated BLEU score),
  "fluency": number (1-10 rating, where 10 is flawless native-sounding),
  "adequacy": number (1-10 rating, where 10 is 100% meaning preservation),
  "errors": [
    {
      "id": "string (unique error ID, e.g. err-1, err-2)",
      "tag": "grammar" | "omission" | "word choice" | "register",
      "description": "Short explanation of why this translation is incorrect under the selected domain guidelines",
      "text": "The exact word or phrase inside the target translation that is wrong",
      "offset": number (0-indexed character index in the translated text where the incorrect text starts),
      "length": number (character length of the incorrect text segment),
      "correction": "string (the suggested correct word or alternative phrasing that should be written instead)"
    }
  ],
  "toneCheck": {
    "sourceTone": "formal" | "casual" | "neutral",
    "targetTone": "formal" | "casual" | "neutral",
    "match": boolean,
    "notes": "Short explanation of tone match or mismatch"
  },
  "verdict": "Detailed summary critique. It MUST be formatted as a markdown list of pointers/bullet points starting with '- '. Detail exactly: 1) What is missing in the translation (omitted words), 2) Where spacing or punctuation marks are incorrect/missing (specifying the exact preceding and succeeding words, e.g. 'Missing period after word X' or 'Double space between words Y and Z'), and 3) A general feedback wrap-up."
}

Important guidelines:
${glossary && glossary.length > 0 ? `- IMPORTANT: The following words in the Glossary list MUST NOT be translated and must remain exactly as they are in the source text: ${glossary.join(', ')}. If a glossary term is kept untranslated, it MUST NOT negatively affect the BLEU, fluency, or adequacy scores of the translation (do not penalize for leaving them untranslated). If a glossary term IS translated, misspelled, or modified, you must flag it as a critical 'word choice' error, explain the violation, provide the original untranslated term as the 'correction', and penalize the scores.` : ''}
- Spelling Errors: You MUST check the translated text for any spelling errors or typos in the target language. If any spelling errors are found, you must flag them as 'grammar' errors, describe the misspelling and its location, provide the correct spelling in the 'correction' field, and penalize the fluency and BLEU scores.
- Formatting & Spacing: You must be extremely sensitive to text structure. If there are consecutive double spaces (e.g., "  "), trailing whitespace, or invalid punctuation spacing, flag it as a 'grammar' error, reduce the fluency score, and suggest the cleaned single-space segment as the correction. You must specify the location in the description (e.g., "consecutive double spaces between words 'X' and 'Y'").
- Strict Word-to-Word Completeness Check: Compare the source text and the translation strictly word-for-word. If even a single word, modifier, descriptor, noun, or verb from the source is deleted, missing, or untranslated in the target text, you MUST flag it as an 'omission' error. The error description MUST identify exactly which source word was omitted (e.g. "Omission: Missing translation for the word 'X'") and state the location where it is missing.
- Comprehensive Verdict Summary: The final "verdict" string MUST be formatted as a list of bullet points starting with "- " (pointers) outlining exactly which word(s) are missing or left untranslated from the source text, any spelling errors found, the exact locations of punctuation/spacing issues (e.g. "Punctuation error: missing period after the word 'X'"), and a final wrap-up score feedback.
- If domain is Medical or Legal, penalize heavily for word choice errors. For example, "clinical trial" should be "ensayo clínico" in Spanish (never "juicio clínico").
- Ensure all character offsets and lengths match the translated text EXACTLY.
- If there are no errors, return an empty errors array [].
- Respond ONLY with the raw JSON object. Do not include markdown code block formatting (like \`\`\`json).`;

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:5173", 
            "X-Title": "Qualingo"
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: `Source Text: "${sourceText}"\nTranslated Text: "${translatedText}"` }
            ],
            response_format: { type: "json_object" },
            max_tokens: 1500
          })
        });

        const json = await response.json();
        const content = json.choices[0].message.content;
        const result = JSON.parse(content);

        const evaluation = {
          sourceText,
          translatedText,
          languagePair,
          domain,
          engine,
          bleu: Number(result.bleu) || 80,
          fluency: Number(result.fluency) || 8,
          adequacy: Number(result.adequacy) || 8,
          errors: Array.isArray(result.errors) ? result.errors : [],
          toneCheck: result.toneCheck || { sourceTone: 'neutral', targetTone: 'neutral', match: true, notes: '' },
          verdict: result.verdict || 'Evaluation completed successfully.',
          glossary: glossary
        };

        this.addEvaluation(evaluation).then((saved) => {
          resolve(saved);
        });

      } catch (err) {
        console.error("OpenRouter Live API call failed, falling back to local simulator:", err);
        this.runMockEvaluation(sourceText, translatedText, languagePair, domain, engine).then(resolve);
      }
    });
  }

  // Run a mock evaluation using advanced rules
  static runMockEvaluation(
    sourceText: string,
    translatedText: string,
    languagePair: string,
    domain: 'Medical' | 'Legal' | 'Technical' | 'Marketing' | 'General',
    engine: 'Google Translate' | 'DeepL' | 'Systran' | 'Gemini' | 'Custom MT' = 'Google Translate',
    glossary: string[] = []
  ): Promise<Evaluation> {
    return new Promise((resolve) => {
      setTimeout(() => {
        // Run simulated quality checks
        const errors: ErrorTag[] = [];

        const isGlossaryTerm = (term: string) => {
          return glossary.some(g => g.toLowerCase() === term.toLowerCase());
        };
        
        // 0. Check glossary (Do Not Translate) violations
        if (glossary && glossary.length > 0) {
          glossary.forEach((term, idx) => {
            const termLower = term.toLowerCase();
            // If the source text contains the term, but the translation does not contain it exactly:
            if (sourceText.toLowerCase().includes(termLower) && !translatedText.toLowerCase().includes(termLower)) {
              errors.push({
                id: `gl-err-${idx}`,
                tag: 'word choice',
                description: `Glossary violation: The term "${term}" must remain untranslated as per glossary guidelines.`,
                text: translatedText.substring(0, Math.min(10, translatedText.length)),
                offset: 0,
                length: Math.min(10, translatedText.length),
                correction: term
              });
            }
          });
        }

        // A. Check for consecutive double spaces
        if (/\s{2,}/.test(translatedText)) {
          const doubleSpaceIdx = translatedText.search(/\s{2,}/);
          const beforeContext = translatedText.substring(Math.max(0, doubleSpaceIdx - 15), doubleSpaceIdx).trim().split(/\s+/).slice(-1)[0] || '';
          const afterContext = translatedText.substring(doubleSpaceIdx + 2, Math.min(translatedText.length, doubleSpaceIdx + 17)).trim().split(/\s+/)[0] || '';
          const contextMsg = beforeContext && afterContext 
            ? `located between the words "${beforeContext}" and "${afterContext}"`
            : beforeContext 
              ? `located after the word "${beforeContext}"`
              : afterContext 
                ? `located before the word "${afterContext}"`
                : `at character index ${doubleSpaceIdx}`;

          errors.push({
            id: 'sp-1',
            tag: 'grammar',
            description: `Formatting Error: Found consecutive double spaces ${contextMsg}. Text spacing should be single-spaced and uniform.`,
            text: '  ',
            offset: doubleSpaceIdx,
            length: 2,
            correction: ' '
          });
        }

        // B. Check for trailing whitespace
        if (/\s+$/.test(translatedText)) {
          const trailingWhitespace = translatedText.match(/\s+$/)![0];
          const lastWord = translatedText.trim().split(/\s+/).slice(-1)[0] || '';
          errors.push({
            id: 'sp-2',
            tag: 'grammar',
            description: `Formatting Error: Found unnecessary trailing whitespace after the final word "${lastWord}".`,
            text: trailingWhitespace,
            offset: translatedText.length - trailingWhitespace.length,
            length: trailingWhitespace.length,
            correction: ''
          });
        }

        // C. Check for general punctuation mismatch
        const sourceEndsPunc = /[.!?]$/.test(sourceText.trim());
        const targetEndsPunc = /[.!?]$/.test(translatedText.trim());
        if (sourceEndsPunc && !targetEndsPunc && translatedText.length > 0) {
          const lastWord = translatedText.trim().split(/\s+/).slice(-1)[0] || '';
          errors.push({
            id: 'sp-3',
            tag: 'grammar',
            description: `Punctuation Mismatch: Missing the final sentence-terminating punctuation mark "${sourceText.trim().slice(-1)}" after the final word "${lastWord}".`,
            text: translatedText.slice(-1),
            offset: translatedText.length - 1,
            length: 1,
            correction: translatedText.slice(-1) + sourceText.trim().slice(-1)
          });
        }

        // D. Check for deleted words / omissions based on word count ratio
        const sourceWords = sourceText.trim().split(/\s+/).filter(Boolean);
        const targetWords = translatedText.trim().split(/\s+/).filter(Boolean);
        
        if (targetWords.length < sourceWords.length && sourceWords.length > 0) {
          const missingCount = sourceWords.length - targetWords.length;
          errors.push({
            id: 'om-1',
            tag: 'omission',
            description: `Word omission detected: The translation appears to have omitted approximately ${missingCount} word(s) compared to the source text.`,
            text: translatedText.substring(0, Math.min(15, translatedText.length)) || '[empty]',
            offset: 0,
            length: Math.min(15, translatedText.length),
            correction: '[Complete the missing parts]'
          });
        }

        // E. Check for simulated spelling errors/typos in mock translation
        const spellingTypos: { [misspelled: string]: string } = {
          'paiente': 'paciente',
          'embaraso': 'embarazo',
          'desicion': 'decisión',
          'infarcion': 'infarto',
          'vertag': 'Vertrag',
          'sefty': 'safety',
          'gramatica': 'gramática'
        };

        const tgt = translatedText.toLowerCase();
        Object.keys(spellingTypos).forEach((misspelled) => {
          if (tgt.includes(misspelled)) {
            const idx = tgt.indexOf(misspelled);
            errors.push({
              id: `sp-err-${misspelled}`,
              tag: 'grammar',
              description: `Spelling error: "${misspelled}" is misspelled. It should be spelled "${spellingTypos[misspelled]}".`,
              text: translatedText.substring(idx, idx + misspelled.length),
              offset: idx,
              length: misspelled.length,
              correction: spellingTypos[misspelled]
            });
          }
        });

        // Calculate dynamic scores based on error counts and types
        let bleu = 80;
        let fluency = 8;
        let adequacy = 8;

        errors.forEach(e => {
          if (e.tag === 'omission') {
            bleu -= 25;
            adequacy -= 3;
          } else if (e.tag === 'grammar') {
            bleu -= 5;
            fluency -= 1;
          } else if (e.tag === 'word choice') {
            bleu -= 15;
            adequacy -= 2;
          } else if (e.tag === 'register') {
            bleu -= 10;
            fluency -= 2;
          }
        });

        let sourceTone: 'formal' | 'casual' | 'neutral' = 'neutral';
        let targetTone: 'formal' | 'casual' | 'neutral' = 'neutral';
        let verdict = '';

        const src = sourceText.toLowerCase();

        // 1. Check tone and register
        if (src.includes('shall') || src.includes('hereby') || src.includes('submit') || src.includes('authorized') || src.includes('contract')) {
          sourceTone = 'formal';
        } else if (src.includes('hey') || src.includes('wanna') || src.includes('cool') || src.includes('!') || src.includes('life easier')) {
          sourceTone = 'casual';
        }

        // Target tone flags
        if (languagePair.includes('German')) {
          if (tgt.includes('du ') || tgt.includes('dir ') || tgt.includes('dein')) {
            targetTone = 'casual';
          } else if (tgt.includes('sie ') || tgt.includes('ihnen ') || tgt.includes('ihr ')) {
            targetTone = 'formal';
          } else {
            targetTone = sourceTone;
          }
        } else if (languagePair.includes('Spanish')) {
          if (tgt.includes('tú ') || tgt.includes('te ') || tgt.includes('tu ')) {
            targetTone = 'casual';
          } else if (tgt.includes('usted') || tgt.includes('su ')) {
            targetTone = 'formal';
          } else {
            targetTone = sourceTone;
          }
        } else {
          targetTone = sourceTone; // default match
        }

        // 2. Perform domain checks
        if (domain === 'Medical') {
          if (src.includes('patient') && !tgt.includes('paciente') && !tgt.includes('patient') && !isGlossaryTerm('patient')) {
            errors.push({
              id: 'm-1',
              tag: 'word choice',
              description: 'Missing correct medical term for "patient".',
              text: translatedText.substring(0, Math.min(15, translatedText.length)) + '...',
              offset: 0,
              length: Math.min(15, translatedText.length),
              correction: languagePair.includes('Spanish') ? 'paciente' : 'patient'
            });
            bleu -= 15;
            adequacy -= 2;
          }
          if (src.includes('infarction') && !tgt.includes('infarto') && !isGlossaryTerm('infarction')) {
            errors.push({
              id: 'm-2',
              tag: 'word choice',
              description: 'Critical Medical terminology failure: "infarction" should be translated as "infarto".',
              text: translatedText.includes('juicio') ? 'juicio' : translatedText.substring(5, Math.min(15, translatedText.length)),
              offset: translatedText.indexOf('juicio') !== -1 ? translatedText.indexOf('juicio') : 5,
              length: 6,
              correction: 'infarto'
            });
            bleu -= 20;
            adequacy -= 3;
            fluency -= 1;
          }
        } else if (domain === 'Legal') {
          if (sourceTone === 'formal' && targetTone === 'casual') {
            errors.push({
              id: 'l-1',
              tag: 'register',
              description: 'Formality mismatch: The source document requires formal language. The translation uses informal pronouns or addressing style.',
              text: languagePair.includes('German') ? 'Du' : 'tú',
              offset: 0,
              length: 2,
              correction: languagePair.includes('German') ? 'Sie' : 'usted'
            });
            bleu -= 10;
            fluency -= 2;
          }
          if (src.includes('agreement') && !tgt.includes('vertrag') && !tgt.includes('acuerdo') && !tgt.includes('convenio') && !isGlossaryTerm('agreement')) {
            errors.push({
              id: 'l-2',
              tag: 'word choice',
              description: 'Standard legal translation for "agreement" (Vertrag/Acuerdo) is missing.',
              text: translatedText.substring(Math.min(10, translatedText.length), Math.min(20, translatedText.length)),
              offset: Math.min(10, translatedText.length),
              length: Math.min(10, translatedText.length),
              correction: languagePair.includes('German') ? 'Vertrag' : 'acuerdo'
            });
            bleu -= 10;
          }
        } else if (domain === 'Technical') {
          if (src.length > 30 && tgt.length < src.length * 0.5) {
            errors.push({
              id: 't-1',
              tag: 'omission',
              description: 'Significant content omission detected. Translation is substantially shorter than source text.',
              text: translatedText,
              offset: 0,
              length: translatedText.length,
              correction: '[Insert full translation segment]'
            });
            bleu -= 30;
            adequacy -= 4;
          }
        } else if (domain === 'Marketing') {
          if (src.includes('introducing') && !tgt.includes('introducir') && !tgt.includes('presentando') && !tgt.includes('nuestro') && !tgt.includes('wir stellen') && !tgt.includes('نقدم')) {
            errors.push({
              id: 'mar-1',
              tag: 'word choice',
              description: 'Marketing hook "Introducing" is translated too literally or awkwardly.',
              text: translatedText.substring(0, Math.min(10, translatedText.length)),
              offset: 0,
              length: Math.min(10, translatedText.length),
              correction: languagePair.includes('German') ? 'Wir stellen vor...' : languagePair.includes('Spanish') ? 'Presentamos...' : 'نقدم...'
            });
            bleu -= 5;
            fluency -= 1;
          }
        }

        // Basic heuristic spelling/grammar errors for shorter/random translations
        if (translatedText.split(' ').length < 3 && translatedText.length > 0) {
          bleu = 30;
          fluency = 3;
          adequacy = 3;
          errors.push({
            id: 'g-1',
            tag: 'grammar',
            description: 'The translation is too short to construct a valid grammatical sentence structure.',
            text: translatedText,
            offset: 0,
            length: translatedText.length,
            correction: '[Provide complete translation sentence]'
          });
        }

        // Adjust scores to be within boundaries
        bleu = Math.max(10, Math.min(100, bleu));
        fluency = Math.max(1, Math.min(10, fluency));
        adequacy = Math.max(1, Math.min(10, adequacy));

        const toneMatch = sourceTone === targetTone;
        const toneNotes = toneMatch
          ? `Perfect alignment. Both source and translation are classified as ${sourceTone}.`
          : `Mismatch. The source text is ${sourceTone} while the translation sounds ${targetTone}.`;

        if (errors.length === 0) {
          verdict = `EXCELLENT QUALITY: The translation is highly accurate, fluent, and aligns perfectly with the ${domain} domain requirements. No editing required. Ready for client delivery.`;
        } else {
          const errorSummary = errors.map((e) => `- **[${e.tag.toUpperCase()}]** inside "${e.text}": ${e.description} (Suggested Correction: "${e.correction || 'N/A'}")`).join('\n');
          verdict = `REQUIRES EDITING: Found ${errors.length} quality issue(s) in translation metrics.\n\n### Summary of Issues:\n${errorSummary}\n\nPlease check the highlighted segments and correct the spacing, omissions, or word choices.`;
        }

        const evaluation: Omit<Evaluation, 'id' | 'createdAt' | 'userEmail'> = {
          sourceText,
          translatedText,
          languagePair,
          domain,
          engine,
          bleu,
          fluency,
          adequacy,
          errors,
          toneCheck: {
            sourceTone,
            targetTone,
            match: toneMatch,
            notes: toneNotes
          },
          verdict
        };

        this.addEvaluation(evaluation).then((saved) => {
          resolve(saved);
        });
      }, 1000);
    });
  }

  // Engine Comparison Diff Algorithm (Word-by-word diff)
  static getDiff(textA: string, textB: string): { type: 'common' | 'added' | 'removed'; text: string }[] {
    const wordsA = textA.trim().split(/\s+/);
    const wordsB = textB.trim().split(/\s+/);
    const result: { type: 'common' | 'added' | 'removed'; text: string }[] = [];
    
    let i = 0;
    let j = 0;
    
    while (i < wordsA.length || j < wordsB.length) {
      if (i < wordsA.length && j < wordsB.length && wordsA[i] === wordsB[j]) {
        result.push({ type: 'common', text: wordsA[i] + ' ' });
        i++;
        j++;
      } else {
        let foundMatch = false;
        for (let k = 1; k < 5; k++) {
          if (i + k < wordsA.length && wordsA[i + k] === wordsB[j]) {
            for (let d = 0; d < k; d++) {
              result.push({ type: 'removed', text: wordsA[i + d] + ' ' });
            }
            i += k;
            foundMatch = true;
            break;
          }
          if (j + k < wordsB.length && wordsA[i] === wordsB[j + k]) {
            for (let a = 0; a < k; a++) {
              result.push({ type: 'added', text: wordsB[j + a] + ' ' });
            }
            j += k;
            foundMatch = true;
            break;
          }
        }
        
        if (!foundMatch) {
          if (i < wordsA.length) {
            result.push({ type: 'removed', text: wordsA[i] + ' ' });
            i++;
          }
          if (j < wordsB.length) {
            result.push({ type: 'added', text: wordsB[j] + ' ' });
            j++;
          }
        }
      }
    }
    
    return result;
  }

  // AI Agent Question Answering using OpenRouter Gemini API
  static handleAgentQuery(query: string, history: ChatMessage[]): Promise<ChatMessage> {
    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;

    if (!apiKey) {
      console.warn("VITE_OPENROUTER_API_KEY is not defined. Falling back to local agent simulator.");
      return this.handleMockAgentQuery(query, history);
    }

    return new Promise(async (resolve) => {
      try {
        const evals = await this.getEvaluations();
        
        // Prepare context from evaluations
        const context = evals.slice(0, 10).map(e => ({
          id: e.id,
          source: e.sourceText,
          translation: e.translatedText,
          langPair: e.languagePair,
          domain: e.domain,
          engine: e.engine,
          bleu: e.bleu,
          fluency: e.fluency,
          adequacy: e.adequacy,
          verdict: e.verdict,
          errorsCount: e.errors.length,
          errors: e.errors.map(err => `${err.tag}: ${err.description} ("${err.text}")`)
        }));

        const systemPrompt = `You are Qualingo AI, an expert Translation Quality Analyst for Qualingo.
You help translation teams, language managers, and QA analysts review quality reviews, identify underperforming language pairs/domains/engines, and recommend correction workflows.

You have direct access to the database logs. Here is the context of the recent 10 evaluations in the database:
${JSON.stringify(context, null, 2)}

Instructions:
- Provide highly detailed, analytical, and professional insights.
- Format your response using GitHub-style Markdown (including titles, tables, bold text, and bullet lists).
- If the user asks about a specific language pair or underperforming engine, check the database logs above, compute the averages, and present the actual numbers.
- Answer queries naturally. Keep the tone helpful, technical, and objective.`;

        // Format history for API request
        const messages = [
          { role: "system", content: systemPrompt },
          ...history.slice(-6).map(m => ({
            role: m.role === 'user' ? 'user' as const : 'assistant' as const,
            content: m.content
          })),
          { role: "user", content: query }
        ];

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:5173",
            "X-Title": "Qualingo"
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: messages,
            max_tokens: 1500
          })
        });

        const json = await response.json();
        const answer = json.choices[0].message.content;

        resolve({
          id: 'msg-' + Date.now(),
          role: 'assistant',
          content: answer,
          thinking: [
            'Parser: Tokenizing query parameters...',
            'Repository: Fetching database logs from Supabase...',
            'Model: Feeding evaluation logs context to Gemini API...',
            'Synthesizer: Generating markdown metrics and insights...'
          ],
          timestamp: new Date().toISOString()
        });

      } catch (err) {
        console.error("OpenRouter Agent Query failed, falling back to local agent simulator:", err);
        this.handleMockAgentQuery(query, history).then(resolve);
      }
    });
  }

  // AI Agent Question Answering Simulator
  static handleMockAgentQuery(query: string, _history: ChatMessage[]): Promise<ChatMessage> {
    this.init();
    return new Promise(async (resolve) => {
      const evals = await this.getEvaluations();
      setTimeout(() => {
        const queryLower = query.toLowerCase();
        
        let thinking: string[] = [
          'Parser: Tokenizing query parameters...',
          'Repository: Querying historical translation evaluation schema...',
          'Analyzer: Aggregating error frequency records...'
        ];
        let content = '';

        if (queryLower.includes('arabic') || queryLower.includes('performance dip') || queryLower.includes('underperforming')) {
          thinking.push(
            'Analyzer: Found 2 Arabic evaluations in database.',
            'Metrics: Computing BLEU stats for Arabic (mean = 57.5, expected = 75.0).',
            'Error Tracker: Isolating Arabic error clusters...',
            'Correlation: Found strong correlation between low Arabic adequacy/fluency and "register" dialect conflicts in marketing docs, plus severe omissions in safety guides.'
          );
          
          content = `### Arabic Translation Quality Analysis (Current Month)

Based on recent evaluations, Arabic translations are performing significantly below the company average (Average BLEU is **57.5** compared to the target threshold of **75.0**).

#### Key Issues Found:
1. **Dialect Conflation (Register Error)**: Modern Standard Arabic (MSA) is being mixed with colloquial dialects (e.g., Egyptian/Levantine Arabic) within marketing copy. This creates an inconsistent voice.
2. **Critical Content Omissions**: Safety and Technical manuals exhibit omissions of critical warning clauses.

| Metric | Current Arabic | App Average | Status |
| :--- | :---: | :---: | :---: |
| **BLEU** | 57.5 | 71.0 | 🔴 Warning |
| **Fluency** | 7.0 | 7.0 | 🟡 Neutral |
| **Adequacy** | 4.0 | 6.8 | 🔴 Critical |

#### Strategic Recommendations:
* **Enforce Strict Glossary Controls**: Load terminology lists for Arabic safety tools into Google Translate and Custom MT engines.
* **Dialect Filters**: Update system instructions for the translation engine to explicitly restrict colloquial phrases and mandate formal Modern Standard Arabic (MSA) endings.`;
        } 
        else if (queryLower.includes('medical') || queryLower.includes('error') || queryLower.includes('terminology')) {
          thinking.push(
            'Analyzer: Filtering database by domain = "Medical"...',
            'Found 1 evaluation (Medical) with active critical word-choice tags.',
            'Summary: Terminology mismatch is the #1 driver of quality drops in medical translations.'
          );
          content = `### Medical Domain Quality Breakdown

Analysis of evaluations under the **Medical** domain indicates a major issue with terminology accuracy. 

#### Major Discoveries:
* **The "Trial/Judgment" Error**: Machine translation engines consistently struggle with English polysemous words. For example, "clinical trial" is frequently mistranslated as "juicio clínico" (legal trial) instead of "ensayo clínico" (medical trial).
* **BLEU Impact**: Terminology errors in medical text drag BLEU scores down to **64.0** and reduce Adequacy to **5.0/10**, which is unacceptable for clinical guidelines.

#### Recommended Interventions:
1. **Terminology Binding**: Bind Qualingo standard medical dictionary to the translation API before translation runs.
2. **Human QA Intervention**: Mandate post-editing review specifically targeting all occurrences of the word "trial", "patient", and "angioplasty" which are frequently mistranslated by generic MT models.`;
        }
        else if (queryLower.includes('compare') || queryLower.includes('engine') || queryLower.includes('deepl') || queryLower.includes('google')) {
          thinking.push(
            'Analyzer: Comparing translation engine performance...',
            'Calculated average BLEU score by engine.',
            'DeepL: avg BLEU = 81.5 (2 samples)',
            'Google Translate: avg BLEU = 54.5 (2 samples)'
          );
          content = `### Translation Engine Comparison Analysis

Comparing the performance statistics of **DeepL** and **Google Translate** across all active evaluations in the database:

| Engine | Evaluations Count | Avg BLEU | Avg Fluency | Avg Adequacy | Best Domain |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **DeepL** | 2 | **81.5** | **7.0** | **8.5** | Legal & Technical |
| **Google Translate** | 2 | **54.5** | **7.5** | **4.5** | General |
| **Systran** | 1 | **70.0** | **6.0** | **8.0** | Marketing |

#### Analysis:
* **DeepL** performs significantly better in highly structured contexts (Legal and Technical), showing a high correlation with correct formal register.
* **Google Translate** suffers from terminology mixups in specialized domains (such as Medical) and is prone to omitting safety instructions in Technical documents.
* **Recommendation**: Standardize on **DeepL** for Legal and Technical projects at Qualingo. Utilize **Google Translate** only for short, generic tasks, and ensure active post-editing is applied.`;
        }
        else {
          thinking.push(
            'Analyzer: Generic user query received.',
            'Scanning database stats for overview...'
          );
          content = `### Qualingo General AI Analysis

Hello! I have scanned your historical evaluation database (containing **${evals.length}** records). Here is a summary of your workspace health:

* **Overall average BLEU score**: ${(evals.reduce((acc, curr) => acc + curr.bleu, 0) / Math.max(1, evals.length)).toFixed(1)}
* **Most frequent issue**: Word Choice errors (accounting for 50% of quality flags).
* **Most reliable engine**: DeepL (Average BLEU: 81.5).

*You can ask me specific questions, such as:*
* "Why are Arabic translations underperforming this month?"
* "What are the common errors in Medical translations?"
* "Compare DeepL and Google Translate performance."`;
        }

        resolve({
          id: 'msg-' + Date.now(),
          role: 'assistant',
          content,
          thinking,
          timestamp: new Date().toISOString()
        });
      }, 1500);
    });
  }

  // Engine Comparison live critique using OpenRouter Gemini API
  static generateComparisonCritique(
    sourceText: string,
    translatedTextA: string,
    translatedTextB: string,
    engineA: string,
    engineB: string,
    domain: string,
    languagePair: string
  ): Promise<{ critique: string; winner: string }> {
    const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;

    if (!apiKey) {
      console.warn("VITE_OPENROUTER_API_KEY is not defined. Falling back to local comparison simulator.");
      return this.generateMockComparisonCritique(sourceText, translatedTextA, translatedTextB, engineA, engineB, domain, languagePair);
    }

    return new Promise(async (resolve) => {
      try {
        const systemPrompt = `You are Qualingo AI, an expert translation quality critique assistant for Qualingo.
You will compare two translations of a source text.
Domain: ${domain}
Language pair: ${languagePair}
Engine A: ${engineA} (Translation: "${translatedTextA}")
Engine B: ${engineB} (Translation: "${translatedTextB}")

Analyze both translations and output a JSON object containing:
1. "critique": A highly detailed and accurate comparative critique in Markdown format. 
   You MUST specify EACH difference between the two engines, provide CONCRETE EXAMPLES quoted from their translations, and ELABORATE on why one phrasing/choice is grammatically, contextually, or domain-wise superior to the other.
   The critique MUST be formatted in pointers/bullet points starting with '- ' under distinct sections:
   - ### Terminology & Word Choice: Specify each translation difference in terminology (crucial for ${domain}), providing examples from Engine A and Engine B, and elaborating on correct conventions.
   - ### Spacing, Punctuation & Formatting: Specify any differences in whitespace, case sensitivity, capitalization, and punctuation marks, citing quotes/examples and elaborating on the correct rules.
   - ### Missing Words & Omissions: Compare the source text word-for-word with both translations. Cite examples of any deleted, missing, or skipped words in either engine, and elaborate on how this affects adequacy.
2. "winner": The name of the winning translation engine ("${engineA}" or "${engineB}").

Return ONLY this structure in JSON:
{
  "critique": "string (Markdown formatted text)",
  "winner": "string (Exactly the winning engine name)"
}`;

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:5173",
            "X-Title": "Qualingo"
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: `Compare: "${sourceText}"` }
            ],
            response_format: { type: "json_object" },
            max_tokens: 1500
          })
        });

        const json = await response.json();
        const content = json.choices[0].message.content;
        const result = JSON.parse(content);
        
        resolve({
          critique: result.critique || 'Comparison completed successfully.',
          winner: result.winner || engineA
        });

      } catch (err) {
        console.error("OpenRouter comparison API call failed, falling back to local simulator:", err);
        this.generateMockComparisonCritique(sourceText, translatedTextA, translatedTextB, engineA, engineB, domain, languagePair).then(resolve);
      }
    });
  }

  // Local rule-based comparison fallback
  static generateMockComparisonCritique(
    sourceText: string,
    translatedTextA: string,
    translatedTextB: string,
    engineA: string,
    engineB: string,
    domain: string,
    _languagePair: string
  ): Promise<{ critique: string; winner: string }> {
    return new Promise((resolve) => {
      setTimeout(() => {
        let critique = '';
        let winner = engineA;
        
        const aWords = translatedTextA.trim().split(/\s+/).filter(Boolean);
        const bWords = translatedTextB.trim().split(/\s+/).filter(Boolean);
        const srcWords = sourceText.trim().split(/\s+/).filter(Boolean);

        const aErrors: string[] = [];
        const bErrors: string[] = [];

        // 1. Spacing check
        if (/\s{2,}/.test(translatedTextA)) {
          aErrors.push(`- **[Spacing]** found consecutive double spaces inside Engine A's translation.`);
        }
        if (/\s{2,}/.test(translatedTextB)) {
          bErrors.push(`- **[Spacing]** found consecutive double spaces inside Engine B's translation.`);
        }

        // 2. Case sensitivity check
        if (translatedTextA.length > 0 && /[a-z]/.test(translatedTextA.trim().charAt(0))) {
          aErrors.push(`- **[Case Sensitivity]** Engine A translation does not start with a capitalized letter.`);
        }
        if (translatedTextB.length > 0 && /[a-z]/.test(translatedTextB.trim().charAt(0))) {
          bErrors.push(`- **[Case Sensitivity]** Engine B translation does not start with a capitalized letter.`);
        }

        // 3. Punctuation checks
        const srcEndsPunc = /[.!?]$/.test(sourceText.trim());
        if (srcEndsPunc) {
          const char = sourceText.trim().slice(-1);
          if (!new RegExp(`\\${char}$`).test(translatedTextA.trim())) {
            aErrors.push(`- **[Punctuation]** Engine A is missing the ending punctuation mark "${char}".`);
          }
          if (!new RegExp(`\\${char}$`).test(translatedTextB.trim())) {
            bErrors.push(`- **[Punctuation]** Engine B is missing the ending punctuation mark "${char}".`);
          }
        }

        // 4. Omission/missing words checks
        if (aWords.length < srcWords.length) {
          const diff = srcWords.length - aWords.length;
          aErrors.push(`- **[Omission]** Engine A is missing approximately ${diff} word(s) compared to the source text.`);
        }
        if (bWords.length < srcWords.length) {
          const diff = srcWords.length - bWords.length;
          bErrors.push(`- **[Omission]** Engine B is missing approximately ${diff} word(s) compared to the source text.`);
        }

        // 5. Terminology domain overrides
        const aLower = translatedTextA.toLowerCase();
        const bLower = translatedTextB.toLowerCase();
        const srcLower = sourceText.toLowerCase();

        if (domain === 'Medical') {
          if (srcLower.includes('infarction')) {
            if (!aLower.includes('infarto')) {
              aErrors.push(`- **[Word Choice]** Engine A translated medical term "infarction" incorrectly (missing "infarto").`);
            }
            if (!bLower.includes('infarto')) {
              bErrors.push(`- **[Word Choice]** Engine B translated medical term "infarction" incorrectly (missing "infarto").`);
            }
          }
        } else if (domain === 'Legal') {
          if (srcLower.includes('agreement')) {
            if (!aLower.includes('acuerdo') && !aLower.includes('vertrag')) {
              aErrors.push(`- **[Word Choice]** Engine A translated legal term "agreement" incorrectly.`);
            }
            if (!bLower.includes('acuerdo') && !bLower.includes('vertrag')) {
              bErrors.push(`- **[Word Choice]** Engine B translated legal term "agreement" incorrectly.`);
            }
          }
        }

        // 6. Spelling check
        const spellingTypos: { [misspelled: string]: string } = {
          'paiente': 'paciente',
          'embaraso': 'embarazo',
          'desicion': 'decisión',
          'infarcion': 'infarto',
          'vertag': 'Vertrag',
          'sefty': 'safety',
          'gramatica': 'gramática'
        };

        Object.keys(spellingTypos).forEach((misspelled) => {
          if (aLower.includes(misspelled)) {
            aErrors.push(`- **[Spelling]** Engine A contains spelling error: "${misspelled}" should be spelled "${spellingTypos[misspelled]}".`);
          }
          if (bLower.includes(misspelled)) {
            bErrors.push(`- **[Spelling]** Engine B contains spelling error: "${misspelled}" should be spelled "${spellingTypos[misspelled]}".`);
          }
        });

        // Choose winner based on least errors
        if (aErrors.length <= bErrors.length) {
          winner = engineA;
        } else {
          winner = engineB;
        }

        // Construct Critique
        critique = `### Comparative Analysis between **${engineA}** and **${engineB}**:\n\n`;
        
        critique += `### Terminology & Word Choice:\n`;
        if (domain === 'Medical') {
          if (srcLower.includes('infarction')) {
            critique += `- **Infarction translation**: \n  - *Example*: Engine A used "${translatedTextA.includes('juicio') ? 'juicio' : 'un infarto'}", Engine B used "${translatedTextB.includes('infarto') ? 'infarto' : 'otra'}"\n  - *Elaboration*: "Infarction" is a medical condition. Engine B's translation "infarto" is clinically accurate. Engine A's use of "juicio" translates to "judgment/lawsuit", causing a dangerous terminology error.\n`;
          } else {
            critique += `- **Clinical terms**: \n  - *Example*: Engine A: "${translatedTextA}", Engine B: "${translatedTextB}"\n  - *Elaboration*: Both engines resolved standard terminology, but Engine B maintains a more professional tone suitable for healthcare logs.\n`;
          }
        } else if (domain === 'Legal') {
          if (srcLower.includes('agreement')) {
            critique += `- **Agreement translation**: \n  - *Example*: Engine A used "${aLower.includes('acuerdo') ? 'acuerdo' : aLower.includes('vertrag') ? 'Vertrag' : 'untranslated'}", Engine B used "${bLower.includes('acuerdo') ? 'acuerdo' : bLower.includes('vertrag') ? 'Vertrag' : 'untranslated'}"\n  - *Elaboration*: "Agreement" in legal settings translates to "acuerdo" or "Vertrag". Using standard legal terms is essential for contract validity.\n`;
          } else {
            critique += `- **Legal terms**: \n  - *Example*: Engine A: "${translatedTextA}", Engine B: "${translatedTextB}"\n  - *Elaboration*: Standard register is preserved, but Engine B features better active-voice constructions.\n`;
          }
        } else {
          critique += `- **General terminology**: \n  - *Example*: Engine A: "${translatedTextA}", Engine B: "${translatedTextB}"\n  - *Elaboration*: Word choices are acceptable, though Engine B displays slightly better vocabulary flow.\n`;
        }

        critique += `\n### Spacing, Punctuation & Formatting:\n`;
        if (aErrors.some(e => e.includes('Spacing') || e.includes('Punctuation') || e.includes('Case')) || bErrors.some(e => e.includes('Spacing') || e.includes('Punctuation') || e.includes('Case'))) {
          const formattingA = aErrors.filter(e => e.includes('Spacing') || e.includes('Punctuation') || e.includes('Case'));
          const formattingB = bErrors.filter(e => e.includes('Spacing') || e.includes('Punctuation') || e.includes('Case'));
          
          if (formattingA.length > 0) {
            critique += `#### **${engineA} Spacing/Punctuation issues:**\n` + formattingA.map(e => e + `\n  - *Elaboration*: Incorrect spacing or punctuation changes the syntactic flow and structure of the sentence.`).join('\n') + '\n';
          }
          if (formattingB.length > 0) {
            critique += `#### **${engineB} Spacing/Punctuation issues:**\n` + formattingB.map(e => e + `\n  - *Elaboration*: Formatting slips make the translation look unprofessional and can lead to parser issues in automated publishing pipelines.`).join('\n') + '\n';
          }
        } else {
          critique += `- **No spacing or formatting errors**: Both Engine A and Engine B preserved double spaces, case formatting, and ending punctuation terminators accurately.\n`;
        }

        critique += `\n### Missing Words & Omissions:\n`;
        if (aWords.length < srcWords.length || bWords.length < srcWords.length) {
          if (aWords.length < srcWords.length) {
            critique += `- **Engine A deletions**: \n  - *Example*: "${translatedTextA}" (Word count: ${aWords.length} vs Source: ${srcWords.length})\n  - *Elaboration*: Missing words reduce the semantic adequacy, omitting critical contextual detail from the source text.\n`;
          }
          if (bWords.length < srcWords.length) {
            critique += `- **Engine B deletions**: \n  - *Example*: "${translatedTextB}" (Word count: ${bWords.length} vs Source: ${srcWords.length})\n  - *Elaboration*: Omitting words leads to incomplete translation meaning, failing translation guidelines.\n`;
          }
        } else {
          critique += `- **No omissions detected**: Both translations are complete and account for all words from the source text.\n`;
        }

        critique += `\n### Verdict Summary:\n- **Recommended Engine**: **${winner}** is preferred because it contains fewer formatting, punctuation, or omission errors.\n`;

        resolve({ critique, winner });
      }, 1000);
    });
  }

  // AI Report Generator using OpenRouter Gemini API
  static generateReport(): Promise<{ title: string; summary: string; findings: string; recommendations: string }> {
    this.init();
    return new Promise(async (resolve) => {
      const evals = await this.getEvaluations();
      const apiKey = import.meta.env.VITE_OPENROUTER_API_KEY;

      if (!apiKey) {
        console.warn("VITE_OPENROUTER_API_KEY is not defined. Falling back to local report simulator.");
        this.generateMockReport().then(resolve);
        return;
      }

      try {
        const stats = evals.map(e => ({
          id: e.id,
          source: e.sourceText,
          translation: e.translatedText,
          langPair: e.languagePair,
          domain: e.domain,
          engine: e.engine,
          bleu: e.bleu,
          fluency: e.fluency,
          adequacy: e.adequacy,
          errorsCount: e.errors.length,
          errors: e.errors.map(err => `${err.tag}: ${err.description}`)
        }));

        const systemPrompt = `You are Qualingo AI, an expert translation quality report compiler for Qualingo.
You will compile a translation audit quality report based on the evaluations log in the database.
Here is the evaluations log context:
${JSON.stringify(stats, null, 2)}

Produce a JSON object with this exact structure:
{
  "title": "string (A suitable report title, including the current date)",
  "summary": "string (Executive summary paragraph of overall MT translation quality trends, identifying underperforming elements)",
  "findings": "string (Markdown formatted text with detailed findings grouped by domain, engine comparison metrics, or error frequencies)",
  "recommendations": "string (Markdown formatted list of strategic actionable recommendations for language managers)"
}

Keep all markdown texts professional and detailed. Return ONLY this structure in JSON.`;

        const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:5173",
            "X-Title": "Qualingo"
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash",
            messages: [
              { role: "system", content: systemPrompt },
              { role: "user", content: "Compile the latest quality report based on database records." }
            ],
            response_format: { type: "json_object" },
            max_tokens: 2000
          })
        });

        const json = await response.json();
        const content = json.choices[0].message.content;
        const result = JSON.parse(content);

        resolve({
          title: result.title || `Qualingo MT Quality Report — ${new Date().toLocaleDateString()}`,
          summary: result.summary || 'Summary compiled successfully.',
          findings: result.findings || 'Findings compiled successfully.',
          recommendations: result.recommendations || 'Recommendations compiled successfully.'
        });

      } catch (err) {
        console.error("OpenRouter report API call failed, falling back to local simulator:", err);
        this.generateMockReport().then(resolve);
      }
    });
  }

  // Local report generation fallback
  static generateMockReport(): Promise<{ title: string; summary: string; findings: string; recommendations: string }> {
    return new Promise((resolve) => {
      setTimeout(async () => {
        const evals = await this.getEvaluations();
        const avgBleu = (evals.reduce((acc, curr) => acc + curr.bleu, 0) / Math.max(1, evals.length)).toFixed(1);
        const avgFluency = (evals.reduce((acc, curr) => acc + curr.fluency, 0) / Math.max(1, evals.length)).toFixed(1);
        const avgAdequacy = (evals.reduce((acc, curr) => acc + curr.adequacy, 0) / Math.max(1, evals.length)).toFixed(1);

        const totalErrors = evals.reduce((acc, curr) => acc + curr.errors.length, 0);
        const errorBreakdown = evals.reduce((acc, curr) => {
          curr.errors.forEach(err => {
            acc[err.tag] = (acc[err.tag] || 0) + 1;
          });
          return acc;
        }, {} as Record<string, number>);

        resolve({
          title: `Qualingo MT Quality Report — ${new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}`,
          summary: `This quality report aggregates metrics from ${evals.length} machine-translated evaluations processed by Qualingo. The current average BLEU score is ${avgBleu}/100, which is below the target threshold of 75.0. Analysis shows that domain-specific terminology errors and register inconsistencies represent the bulk of quality issues.`,
          findings: `### 1. Overall Evaluation Metrics
- **Evaluations Audited**: ${evals.length}
- **Average BLEU Score**: ${avgBleu} / 100
- **Average Fluency Rating**: ${avgFluency} / 10
- **Average Adequacy Rating**: ${avgAdequacy} / 10
- **Total Critical Errors Flagged**: ${totalErrors}

### 2. Error Breakdown by Category
- **Word Choice**: ${errorBreakdown['word choice'] || 0} issues
- **Register / Formality**: ${errorBreakdown['register'] || 0} issues
- **Grammar / Syntax**: ${errorBreakdown['grammar'] || 0} issues
- **Omission / Gaps**: ${errorBreakdown['omission'] || 0} issues

### 3. Performance by Language Pair
- **English ➔ Spanish**: BLEU score average: **64.0**. Critical issues include medical terminology mismatches.
- **English ➔ German**: BLEU score average: **81.5**. The primary issue is register/formality mismatch (using casual 'du' in contracts).
- **English ➔ Arabic**: BLEU score average: **57.5**. Suffers from serious content omissions in safety files and dialect mixing.`,
          recommendations: `### 1. Mandatory Post-Editing Protocols
Introduce mandatory human review for all translations under **Medical** and **Legal** domains showing BLEU scores below 75. 

### 2. Custom Glossaries Integration
Directly integrate standard glossary terms into the engines before execution. For **Medical** documents, resolve the translation of "clinical trial" to "ensayo clínico".

### 3. Engine Switching
Transition German and Spanish Legal projects entirely to **DeepL**, which exhibits an average BLEU score of **81.5**, compared to Google Translate's **54.5** on specialized domains. Ensure the API calls specify formal register settings where available.`
        });
      }, 1000);
    });
  }
}
