import sys
import unittest
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import app as portfolio
import arminx_agent


class ArminxApiFailureTests(unittest.TestCase):
    def setUp(self):
        portfolio.app.config['TESTING'] = True

    def test_generator_exception_returns_safe_json_503(self):
        with portfolio.app.test_client() as client:
            with patch.object(arminx_agent.arminx_agent, 'generate_response', side_effect=RuntimeError('private provider traceback')):
                response = client.post('/arminx/api/chat', json={'message': 'Tell me about Arpit'})
        self.assertEqual(response.status_code, 503)
        payload = response.get_json()
        self.assertFalse(payload['success'])
        self.assertIn('retry shortly', payload['error'])
        self.assertNotIn('private provider traceback', response.get_data(as_text=True))

    def test_arminx_uses_matrix_rain_not_portfolio_swarm(self):
        with portfolio.app.test_client() as client:
            response = client.get('/arminx')
        html = response.get_data(as_text=True)
        self.assertEqual(response.status_code, 200)
        self.assertIn('arminx-matrix-intro', html)
        self.assertIn('startMatrixRain', html)
        self.assertIn('showMatrixRainLoader', html)
        self.assertNotIn('id="swarm-loading-overlay"', html)
        self.assertNotIn('swarm-loading.js', html)
        self.assertNotIn('showThinkingOrbs', html)


if __name__ == '__main__':
    unittest.main()
