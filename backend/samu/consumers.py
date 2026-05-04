import json
from channels.generic.websocket import AsyncWebsocketConsumer
from .ai_service import analyze_patient_dossier, get_agent_response

class SamuAIConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        await self.accept()

    async def disconnect(self, close_code):
        pass

    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
            action = data.get('action')
            
            if action == 'analyze_dossier':
                patient = data.get('patient', {})
                query = data.get('query', '')
                # To prevent blocking, ideally we'd use sync_to_async here, 
                # but google genai's generate_content is synchronous.
                # We will wrap it in sync_to_async.
                from asgiref.sync import sync_to_async
                response = await sync_to_async(analyze_patient_dossier)(patient, query)
                
                await self.send(text_data=json.dumps({
                    'type': 'ai_response',
                    'action': 'analyze_dossier',
                    'response': response
                }))

            elif action == 'agent_response':
                message = data.get('message', '')
                from asgiref.sync import sync_to_async
                response = await sync_to_async(get_agent_response)(message)
                
                await self.send(text_data=json.dumps({
                    'type': 'ai_response',
                    'action': 'agent_response',
                    'response': response
                }))
                
        except Exception as e:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'error': str(e)
            }))
