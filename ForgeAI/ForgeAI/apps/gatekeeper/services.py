import ollama

class IntentGatekeeperService:
    @staticmethod
    def classify_intent(user_prompt: str) -> str:
        """
        Analyzes intent using whole-word matching and clean structural prompt parsing
        optimized for smaller local models.
        """
        # 1. FIX: Split sentence into uppercase individual words for an exact match
        prompt_words = set(user_prompt.upper().split())
        app_keywords = {'BUILD', 'CREATE', 'SCAFFOLD', 'GENERATE', 'APPLICATION', 'APP', 'CODE'}
        
        # If any exact key app developer word is found, route it immediately
        if prompt_words.intersection(app_keywords):
            return 'APPLICATION'

        # 2. Optimized prompt for smaller models (llama3.2:1b)
        system_instruction = (
            "You are a routing gatekeeper. Your task is to look at the user message and reply with exactly one word.\n\n"
            "Rules:\n"
            "- If the user wants to build a script, app, website, or software, reply: APPLICATION\n"
            "- If the user is just saying hello, chatting, or talking about anything else (like family, food, or life), reply: CONVERSATION\n\n"
            "Response must be only the word APPLICATION or CONVERSATION."
        )

        try:
            response = ollama.generate(
                model='llama3.2:1b',
                prompt=f"System: {system_instruction}\nUser: {user_prompt}",
                options={
                    "num_predict": 2048,  # 👈 Crucial: Prevents the model from truncating mid-code
                    "temperature": 0.1     # Low temperature keeps output highly deterministic and aligned with the schema
                }
            )
            
            intent = response.get('response', '').strip().upper()
            
            if 'APPLICATION' in intent:
                return 'APPLICATION'
            return 'CONVERSATION'
            
        except Exception as e:
            print(f"Ollama error: {e}")
            return 'CONVERSATION'