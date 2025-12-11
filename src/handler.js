const { nanoid } = require('nanoid')
const books = require('./books')

const addBooksHandler = (request, h) => {
  const { name, year, author, summary, publisher, pageCount, readPage, reading } = request.payload
  if (name === undefined || name === null || name.trim() === '') {
    return h.response({
      status: 'fail',
      message: 'Gagal menambahkan buku. Mohon isi nama buku'
    }).code(400)
  }

  if (readPage > pageCount) {
    return h.response({
      status: 'fail',
      message: 'Gagal menambahkan buku. readPage tidak boleh lebih besar dari pageCount'
    }).code(400)
  }

  if (typeof year !== 'number') {
    return h.response({
      status: 'fail',
      message: 'year harus berupa angka'
    }).code(400)
  }

  if (typeof pageCount !== 'number') {
    return h.response({
      status: 'fail',
      message: 'pageCount harus berupa angka'
    }).code(400)
  }

  if (typeof readPage !== 'number') {
    return h.response({
      status: 'fail',
      message: 'readPage harus berupa angka'
    }).code(400)
  }

  if (typeof reading !== 'boolean') {
    return h.response({
      status: 'fail',
      message: 'reading harus bernilai true atau false'
    }).code(400)
  }

  const id = nanoid(16)
  const finished = pageCount === readPage
  const insertedAt = new Date().toISOString()
  const updatedAt = insertedAt
  const newBook = {
    name, year, author, summary, publisher, pageCount, readPage, reading, id, finished, insertedAt, updatedAt
  }

  books.push(newBook)

  const isSuccess = books.filter((book) => book.id === id).length > 0

  if (isSuccess) {
    const response = h.response({
      status: 'success',
      message: 'Buku berhasil ditambahkan',
      data: {
        bookId: id
      }
    })
    response.code(201)
    return response
  }

  const response = h.response({
    status: 'fail',
    message: 'Buku gagal ditambahkan'
  })
  response.code(500)
  return response
}

const getAllBooks = (request, h) => {
  const { name, reading, finished } = request.query

  let filteredBooks = [...books]

  if (name) {
    const searchName = name.toLowerCase()
    filteredBooks = filteredBooks.filter(book =>
      book.name.toLowerCase().includes(searchName)
    )
  }

  if (reading !== undefined) {
    const isReading = reading === '1'
    filteredBooks = filteredBooks.filter(book =>
      book.reading === isReading
    )
  }

  if (finished !== undefined) {
    const isFinished = finished === '1'
    filteredBooks = filteredBooks.filter(book =>
      book.finished === isFinished
    )
  }

  return {
    status: 'success',
    data: {
      books: filteredBooks.map(book => ({
        id: book.id,
        name: book.name,
        publisher: book.publisher
      }))
    }
  }
}

const getBookByIdHandler = (request, h) => {
  const { bookId } = request.params

  const book = books.filter((b) => b.id === bookId)[0]

  if (book !== undefined) {
    return {
      status: 'success',
      data: {
        book
      }
    }
  }

  const response = h.response({
    status: 'fail',
    message: 'Buku tidak ditemukan'
  })
  response.code(404)
  return response
}

const editBookByIdHandler = (request, h) => {
  const { bookId } = request.params

  const { name, year, author, summary, publisher, pageCount, readPage, reading } = request.payload

  if (name === undefined || name === null || name.trim() === '') {
    return h.response({
      status: 'fail',
      message: 'Gagal memperbarui buku. Mohon isi nama buku'
    }).code(400)
  }

  if (readPage > pageCount) {
    return h.response({
      status: 'fail',
      message: 'Gagal memperbarui buku. readPage tidak boleh lebih besar dari pageCount'
    }).code(400)
  }
  const finished = pageCount === readPage
  const updatedAt = new Date().toISOString()

  const index = books.findIndex((book) => book.id === bookId)

  if (index !== -1) {
    books[index] = {
      ...books[index],
      name,
      year,
      author,
      summary,
      publisher,
      pageCount,
      readPage,
      reading,
      finished,
      updatedAt
    }

    const response = h.response({
      status: 'success',
      message: 'Buku berhasil diperbarui'
    })
    response.code(200)
    return response
  }
  const response = h.response({
    status: 'fail',
    message: 'Gagal memperbarui buku. Id tidak ditemukan'
  })
  response.code(404)
  return response
}

const deleteBookByIdHandler = (request, h) => {
  const { bookId } = request.params

  const index = books.findIndex((book) => book.id === bookId)

  if (index !== -1) {
    books.splice(index, 1)
    const response = h.response({
      status: 'success',
      message: 'Buku berhasil dihapus'
    })
    response.code(200)
    return response
  }

  const response = h.response({
    status: 'fail',
    message: 'Buku gagal dihapus. Id tidak ditemukan'
  })
  response.code(404)
  return response
}

module.exports = { addBooksHandler, getAllBooks, getBookByIdHandler, editBookByIdHandler, deleteBookByIdHandler }
