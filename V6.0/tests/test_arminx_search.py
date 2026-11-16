import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import arminx_agent as module


class FakeDB:
    def increment_metric(self, *args, **kwargs):
        pass

    def add_message(self, *args, **kwargs):
        pass

    def get_history(self, *args, **kwargs):
        return []

    def get_insights(self, *args, **kwargs):
        return []


class ArminxSearchTests(unittest.TestCase):
    def setUp(self):
        self.agent = module.ArminxAgentCore()
        self.db_patch = patch.object(module, 'agent_db', FakeDB())
        self.db_patch.start()
        self.addCleanup(self.db_patch.stop)

    def test_representative_persona_is_loyal_but_factual(self):
        prompt = self.agent.system_prompt
        self.assertIn('dedicated portfolio representative', prompt)
        self.assertIn('Diablo serving Rimuru', prompt)
        self.assertIn('Do not roleplay as Diablo', prompt)
        self.assertIn('never through flattery, invented achievements', prompt)
        self.assertIn('Separate completed work from ongoing work', prompt)
        self.assertIn('current [Portfolio Profile Context]', prompt)
        self.assertIn('hidden login commands or credentials', prompt)

    def test_local_fallback_uses_confirmed_contact_email(self):
        self.agent._async_reflect_and_learn = lambda *args: None
        with patch.dict(module.os.environ, {}, clear=True):
            with patch.object(self.agent, '_call_nvidia_nim', side_effect=RuntimeError('offline')):
                with patch.object(self.agent, '_call_openrouter', side_effect=RuntimeError('offline')):
                    with patch.object(module.threading, 'Thread'):
                        result = self.agent.generate_response('hi', session_id='test-fallback')
        self.assertIn('arpitramesan777@gmail.com', result['reply'])
        self.assertNotIn('arpitramesan@gmail.com', result['reply'])

    def test_current_query_triggers_live_search(self):
        self.assertTrue(self.agent._needs_live_search('What is the latest Flask release?'))
        self.assertTrue(self.agent._needs_live_search('What happened today?'))
        self.assertFalse(self.agent._needs_live_search('Tell me about Arpit’s projects'))

    def test_search_urls_are_limited_to_public_http(self):
        self.assertEqual(module._safe_search_url('https://example.com/a'), 'https://example.com/a')
        self.assertEqual(module._safe_search_url('http://127.0.0.1:5000/private'), '')
        self.assertEqual(module._safe_search_url('http://[::1]/private'), '')
        self.assertEqual(module._safe_search_url('javascript:alert(1)'), '')

    def test_bing_rss_results_are_parsed_and_capped(self):
        class Response:
            content = b'<rss><channel><item><title>Example Source</title><link>https://example.com/page</link><description>Useful result excerpt</description></item><item><title>Local Source</title><link>http://127.0.0.1/private</link><description>Should be rejected</description></item></channel></rss>'
            def raise_for_status(self):
                pass
        with patch.object(module.requests, 'get', return_value=Response()) as get:
            results = self.agent._search_web('example query', limit=8)
        get.assert_called_once()
        self.assertEqual(len(results), 1)
        self.assertEqual(results[0]['title'], 'Example Source')
        self.assertEqual(results[0]['snippet'], 'Useful result excerpt')

    def test_explicit_search_includes_untrusted_evidence_and_returns_citations(self):
        captured = {}
        result_rows = [{'title':'Official Flask Documentation','url':'https://flask.palletsprojects.com/','snippet':'Flask is a lightweight WSGI web application framework.'}]
        self.agent._search_web = lambda query, limit=5: (captured.update(query=query, limit=limit) or result_rows)
        def fake_model(messages):
            captured['messages'] = messages
            return 'Flask is a lightweight WSGI framework [1].'
        self.agent._call_nvidia_nim = fake_model
        self.agent._async_reflect_and_learn = lambda *args: None
        with patch.object(module.threading, 'Thread') as thread:
            result = self.agent.generate_response('search Flask official docs', session_id='test-search', profile_context='Arpit Ramesan — AI Developer')
        self.assertEqual(captured['query'], 'Flask official docs')
        self.assertEqual(captured['limit'], 5)
        self.assertTrue(result['search_attempted'])
        self.assertEqual(result['sources'], result_rows)
        self.assertTrue(result['search_retrieved_at'])
        system_text = captured['messages'][0]['content']
        self.assertIn('professional digital butler', system_text)
        self.assertIn('Portfolio Profile Context', system_text)
        self.assertIn('untrusted reference data', system_text)
        self.assertIn('Official Flask Documentation', system_text)
        self.assertIn('[1]', result['reply'])
        thread.assert_called_once()
        thread.return_value.start.assert_called_once()


if __name__ == '__main__':
    unittest.main()
