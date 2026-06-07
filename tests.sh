#!/bin/bash

BASE_URL="http://localhost:3000/api"

echo "Running API tests..."

# 1. Register
echo "Testing Register..."
TIMESTAMP=$(date +%s)
USERNAME="testuser_$TIMESTAMP"
REGISTER_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d "{\"username\": \"$USERNAME\", \"password\": \"password123\", \"profile_url\": \"http://example.com/pfp.png\"}")
echo $REGISTER_RESPONSE | grep -q '"success":true' && echo "✅ Register Success" || (echo "❌ Register Failed: $REGISTER_RESPONSE"; exit 1)

echo "Registered user: $USERNAME"

# 2. Login
echo "Testing Login..."
LOGIN_RESPONSE=$(curl -s -X POST "$BASE_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d "{\"username\": \"$USERNAME\", \"password\": \"password123\"}")

TOKEN=$(echo "$LOGIN_RESPONSE" | sed 's/.*"token":"\([^"]*\)".*/\1/')

if [[ -z "$TOKEN" || "$TOKEN" == *'{"success":false'* ]]; then
  echo "❌ Login Failed (could not extract token): $LOGIN_RESPONSE"
  exit 1
fi
echo "✅ Login Success"

# 3. Create Post with Tags
echo "Testing Create Post with Tags..."
CREATE_POST_RESPONSE=$(curl -s -X POST "$BASE_URL/posts/new" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title": "Test Post", "content": "This is a test post content", "category": "tech", "parent_thread": null, "tags": ["test", "api"]}')

POST_ID=$(echo "$CREATE_POST_RESPONSE" | sed 's/.*"id":\([0-9]*\).*/\1/')

if [[ -z "$POST_ID" || "$CREATE_POST_RESPONSE" != *'"success":true'* ]]; then
  echo "❌ Create Post Failed: $CREATE_POST_RESPONSE"
  exit 1
fi
echo "✅ Create Post Success (ID: $POST_ID)"

# 4. Get Post and check tags
echo "Testing Get Post..."
GET_POST_RESPONSE=$(curl -s -X GET "$BASE_URL/posts/$POST_ID")
if [[ "$GET_POST_RESPONSE" == *'"success":true'* && "$GET_POST_RESPONSE" == *'"tags":["test","api"]'* ]]; then
  echo "✅ Get Post Success (with tags)"
else
  echo "❌ Get Post Failed or tags missing: $GET_POST_RESPONSE"
  exit 1
fi

# 5. Update Post
echo "Testing Update Post..."
UPDATE_POST_RESPONSE=$(curl -s -X PUT "$BASE_URL/posts/$POST_ID" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"title": "Updated Test Post", "content": "Updated content", "category": "tech", "parent_thread": null, "tags": ["updated"]}')
if [[ "$UPDATE_POST_RESPONSE" == *'"success":true'* ]]; then
  echo "✅ Update Post Success"
else
  echo "❌ Update Post Failed: $UPDATE_POST_RESPONSE"
  exit 1
fi

# 6. Get User Posts
echo "Testing Get User Posts..."
GET_USER_POSTS_RESPONSE=$(curl -s -X GET "$BASE_URL/users/$USERNAME/posts")
if [[ "$GET_USER_POSTS_RESPONSE" == *"Updated Test Post"* ]]; then
  echo "✅ Get User Posts Success"
else
  echo "❌ Get User Posts Failed: $GET_USER_POSTS_RESPONSE"
  exit 1
fi

# 7. Delete Post
echo "Testing Delete Post..."
DELETE_POST_RESPONSE=$(curl -s -X DELETE "$BASE_URL/posts/$POST_ID" \
  -H "Authorization: Bearer $TOKEN")
if [[ "$DELETE_POST_RESPONSE" == *'"success":true'* ]]; then
  echo "✅ Delete Post Success"
else
  echo "❌ Delete Post Failed: $DELETE_POST_RESPONSE"
  exit 1
fi

echo "All tests passed! 🎉"
