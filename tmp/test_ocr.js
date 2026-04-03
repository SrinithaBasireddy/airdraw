async function test() {
  const ink = [
    [
      [100, 150, 200],
      [100, 200, 300],
      [0, 50, 100]
    ]
  ]

  const url = `https://inputtools.google.com/request?itc=handwriting&app=autodraw&requests=${encodeURIComponent(JSON.stringify(ink))}`

  const res = await fetch(url)
  console.log('Status:', res.status)
  console.log('Body:', await res.text())
}

test()
