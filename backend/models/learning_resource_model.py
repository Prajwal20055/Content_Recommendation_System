def make_learning_resource(title, url, category, description=None):
    """Create a learning resource document for MongoDB insertion."""
    return {
        "title": title,
        "url": url,
        "category": category,
        "description": description
    }
