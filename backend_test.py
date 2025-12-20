import requests
import sys
import json
import time
import base64
from datetime import datetime

class AIImageGeneratorTester:
    def __init__(self, base_url="https://media-maestro-47.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        self.generated_media_ids = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        
        result = {
            "test_name": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} - {name}")
        if details:
            print(f"    Details: {details}")

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None, timeout=30):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")

        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=timeout)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=timeout)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=test_headers, timeout=timeout)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=timeout)

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}, Expected: {expected_status}"
            
            if not success:
                try:
                    error_detail = response.json()
                    details += f", Response: {error_detail}"
                except:
                    details += f", Response: {response.text[:200]}"
            else:
                try:
                    response_data = response.json()
                    if isinstance(response_data, dict):
                        # Don't print large base64 data
                        filtered_keys = [k for k in response_data.keys() if k != 'image_base64']
                        print(f"   Response keys: {filtered_keys}")
                        if 'image_base64' in response_data:
                            print(f"   Image data: {len(response_data['image_base64'])} chars")
                except:
                    pass
            
            self.log_test(name, success, details)
            
            if success:
                try:
                    return response.json()
                except:
                    return {}
            return None

        except requests.exceptions.Timeout:
            self.log_test(name, False, f"Request timeout after {timeout}s")
            return None
        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return None

    def test_auth_login(self):
        """Test user login with demo credentials"""
        login_data = {"email": "demo@example.com", "password": "password123"}
        login_response = self.run_test(
            "User Login (Demo Account)",
            "POST",
            "auth/login", 
            200,
            data=login_data
        )
        
        if login_response and 'access_token' in login_response:
            self.token = login_response['access_token']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_auth_register(self):
        """Test user registration as fallback"""
        test_email = f"test_{datetime.now().strftime('%H%M%S')}@example.com"
        data = {"email": test_email, "password": "TestPass123!"}
        
        response = self.run_test(
            "User Registration (Fallback)",
            "POST",
            "auth/register",
            200,
            data=data
        )
        
        if response and 'access_token' in response:
            self.token = response['access_token']
            print(f"   Token obtained: {self.token[:20]}...")
            return True
        return False

    def test_generate_image_openai(self):
        """Test OpenAI image generation"""
        data = {
            "prompt": "A beautiful sunset over mountains with vibrant colors",
            "aspect_ratio": "16:9",
            "ai_model": "openai"
        }
        
        response = self.run_test(
            "Generate Image - OpenAI GPT Image 1",
            "POST",
            "ai/generate-image",
            200,
            data=data,
            timeout=120  # 2 minutes for image generation
        )
        
        if response and 'media_id' in response:
            self.generated_media_ids.append(response['media_id'])
            print(f"   Generated media ID: {response['media_id']}")
            return response['media_id']
        return None

    def test_generate_image_gemini(self):
        """Test Gemini image generation"""
        data = {
            "prompt": "A futuristic robot in a cyberpunk city with neon lights",
            "aspect_ratio": "1:1",
            "ai_model": "gemini"
        }
        
        response = self.run_test(
            "Generate Image - Gemini Nano Banana",
            "POST",
            "ai/generate-image", 
            200,
            data=data,
            timeout=120  # 2 minutes for image generation
        )
        
        if response and 'media_id' in response:
            self.generated_media_ids.append(response['media_id'])
            print(f"   Generated media ID: {response['media_id']}")
            return response['media_id']
        return None

    def test_get_media_library(self):
        """Test getting media library list"""
        response = self.run_test(
            "Get Media Library List",
            "GET",
            "media-library?limit=10",
            200
        )
        
        if response:
            print(f"   Found {len(response)} media items")
            return response
        return []

    def test_get_media_item(self, media_id):
        """Test getting specific media item with full base64"""
        response = self.run_test(
            f"Get Media Item - {media_id}",
            "GET",
            f"media-library/{media_id}",
            200
        )
        
        if response and 'image_base64' in response:
            print(f"   Retrieved media item with base64 data")
            return True
        return False

    def test_delete_media_item(self, media_id):
        """Test deleting media item"""
        response = self.run_test(
            f"Delete Media Item - {media_id}",
            "DELETE",
            f"media-library/{media_id}",
            200
        )
        return response is not None

    def test_image_editor_gemini(self):
        """Test image editing with Gemini (requires reference image)"""
        # Create a simple base64 test image (1x1 pixel PNG)
        test_image_b64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChAI9jU77zgAAAABJRU5ErkJggg=="
        
        data = {
            "prompt": "Add a blue sky background to this image",
            "reference_image": test_image_b64,
            "aspect_ratio": "1:1", 
            "ai_model": "gemini"
        }
        
        response = self.run_test(
            "Edit Image - Gemini",
            "POST",
            "ai/edit-image",
            200,
            data=data,
            timeout=120
        )
        
        if response and 'media_id' in response:
            self.generated_media_ids.append(response['media_id'])
            print(f"   Edited image media ID: {response['media_id']}")
            return response['media_id']
        return None

    def run_all_tests(self):
        """Run all AI Image Generator API tests"""
        print(f"🚀 Starting AI Image Generator API Tests")
        print(f"📍 Testing against: {self.base_url}")
        print("=" * 60)
        
        # Authentication test
        print("\n🔐 Authentication Test")
        if not self.test_auth_login():
            print("❌ Login failed - trying registration...")
            if not self.test_auth_register():
                print("❌ Both login and registration failed - stopping tests")
                return False
        
        # AI Image Generation tests
        print("\n📸 AI Image Generation Tests")
        openai_media_id = self.test_generate_image_openai()
        gemini_media_id = self.test_generate_image_gemini()
        
        # Image editing test
        print("\n✏️ Image Editing Tests")
        edited_media_id = self.test_image_editor_gemini()
        
        # Media Library tests
        print("\n📚 Media Library Tests")
        media_items = self.test_get_media_library()
        
        # Test getting specific media items
        for media_id in self.generated_media_ids[:2]:  # Test first 2 items
            if media_id:
                self.test_get_media_item(media_id)
        
        # Test deletion (only delete one item to keep some for frontend testing)
        if len(self.generated_media_ids) > 1:
            print("\n🗑️ Media Deletion Test")
            self.test_delete_media_item(self.generated_media_ids[-1])
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        if self.generated_media_ids:
            print(f"📷 Generated media IDs for frontend testing: {self.generated_media_ids}")
        
        return success_rate >= 80  # 80% pass rate required

def main():
    tester = AIImageGeneratorTester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open('/app/backend_test_results.json', 'w') as f:
        json.dump({
            'summary': {
                'total_tests': tester.tests_run,
                'passed_tests': tester.tests_passed,
                'success_rate': (tester.tests_passed / tester.tests_run * 100) if tester.tests_run > 0 else 0,
                'timestamp': datetime.now().isoformat(),
                'generated_media_ids': tester.generated_media_ids
            },
            'detailed_results': tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())