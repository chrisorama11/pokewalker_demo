import fs from 'node:fs'
const html=fs.readFileSync('dist/index.html','utf8')
fs.writeFileSync('Pokewalker.html',html.replace(/<script [^>]*src="([^"]+)"><\/script>/,(_,src)=>'<script type="module">'+fs.readFileSync('dist'+src,'utf8').replaceAll('</script','<\\/script')+'</script>'))
