function validateItemInput(data) {
  const errors = [];
  const { title, item_type, category_id, location_id, description, event_date } = data;

  if (!title || title.trim().length < 3) {
    errors.push('Item title must be at least 3 characters.');
  }

  if (!item_type || !['LOST', 'FOUND'].includes(item_type)) {
    errors.push('Item type must be either LOST or FOUND.');
  }

  if (!category_id || isNaN(parseInt(category_id, 10))) {
    errors.push('Please select a valid category.');
  }

  if (!location_id || isNaN(parseInt(location_id, 10))) {
    errors.push('Please select a campus location.');
  }

  if (!description || description.trim().length < 10) {
    errors.push('Please provide a detailed description (at least 10 characters).');
  }

  if (!event_date) {
    errors.push('Please specify the date when the item was lost or found.');
  } else {
    const parsedDate = new Date(event_date);
    if (isNaN(parsedDate.getTime())) {
      errors.push('Invalid event date format.');
    } else if (parsedDate > new Date()) {
      errors.push('Event date cannot be in the future.');
    }
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

module.exports = { validateItemInput };
