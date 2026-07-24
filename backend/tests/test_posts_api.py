from httpx import AsyncClient

POSTS_URL = "/api/v1/posts"


async def test_list_posts_empty(client: AsyncClient) -> None:
    response = await client.get(POSTS_URL)

    assert response.status_code == 200
    assert response.json() == []


async def test_create_post_returns_created_post(client: AsyncClient) -> None:
    response = await client.post(
        POSTS_URL, json={"name": "POST 1", "description": "Hola como estan"}
    )

    assert response.status_code == 201
    body = response.json()
    assert body["name"] == "POST 1"
    assert body["description"] == "Hola como estan"
    assert body["id"] > 0


async def test_create_post_serializes_json_in_camel_case(client: AsyncClient) -> None:
    response = await client.post(POSTS_URL, json={"name": "POST 1", "description": "Hola"})

    body = response.json()
    assert "createdAt" in body
    assert "updatedAt" in body
    assert "created_at" not in body


async def test_create_post_rejects_blank_name(client: AsyncClient) -> None:
    response = await client.post(POSTS_URL, json={"name": "   ", "description": "Hola"})

    assert response.status_code == 422


async def test_list_posts_returns_every_post(client: AsyncClient) -> None:
    for index in range(3):
        await client.post(POSTS_URL, json={"name": f"POST {index}", "description": "Hola"})

    response = await client.get(POSTS_URL)

    assert response.status_code == 200
    assert len(response.json()) == 3


async def test_delete_post_returns_deleted_post(client: AsyncClient) -> None:
    created = (
        await client.post(POSTS_URL, json={"name": "POST 1", "description": "Hola"})
    ).json()

    response = await client.delete(f"{POSTS_URL}/{created['id']}")

    assert response.status_code == 200
    assert response.json()["id"] == created["id"]
    assert response.json()["name"] == "POST 1"

    remaining = (await client.get(POSTS_URL)).json()
    assert remaining == []


async def test_delete_missing_post_returns_404(client: AsyncClient) -> None:
    response = await client.delete(f"{POSTS_URL}/9999")

    assert response.status_code == 404
