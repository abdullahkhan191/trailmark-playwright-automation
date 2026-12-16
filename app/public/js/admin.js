// public/js/admin.js - admin pages, written with jQuery (Lab 9).
// 1. Filter the product table while typing.
// 2. Delete a product with $.ajax (no page reload).
// 3. Check the product form before it is sent.

$(function () {
  // ---------- 1. Live table filter ----------
  $('#adminSearch').on('input', function () {
    const term = $(this).val().toLowerCase();
    $('.admin-table tbody tr').each(function () {
      const text = $(this).find('.product-name, .product-category').text().toLowerCase();
      $(this).toggle(text.includes(term));   // show the row if it matches, hide it if not
    });
  });

  // ---------- 2. Delete with AJAX ----------
  $('.admin-table').on('click', '.delete-button', function () {   // delegated event
    const row = $(this).closest('tr');
    const id = row.data('id');
    const name = $(this).data('name');
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;

    $.ajax({
      url: `/admin/products/${id}`,
      method: 'DELETE',
      dataType: 'json',
      success: function (result) {
        row.fadeOut(400, function () { $(this).remove(); });
        $('#productTotal').text(Number($('#productTotal').text()) - 1);
        $('#adminMessage').removeClass('text-danger').addClass('text-success').text(result.message);
      },
      error: function (xhr) {
        const message = xhr.responseJSON ? xhr.responseJSON.error : 'Delete failed.';
        $('#adminMessage').removeClass('text-success').addClass('text-danger').text(message);
      }
    });
  });

  // ---------- 3. Product form validation ----------
  $('#productForm').on('submit', function (event) {
    const errors = [];
    const name = $('#name').val().trim();
    const price = Number($('#price').val());
    const stock = Number($('#stock').val());

    if (name.length < 2) errors.push('Name must have at least 2 characters.');
    if ($('#price').val() === '' || isNaN(price) || price <= 0) errors.push('Price must be a positive number.');
    if (!Number.isInteger(stock) || stock < 0) errors.push('Stock must be a whole number, 0 or more.');

    if (errors.length > 0) {
      event.preventDefault();
      $('#formErrors').html(errors.join('<br>'));
    }
  });
});
