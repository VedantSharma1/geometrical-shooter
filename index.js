
const canvas = document.querySelector('canvas');
const c = canvas.getContext('2d')

canvas.width = innerWidth
canvas.height = innerHeight

const scoreEl = document.querySelector('#scoreEl')
const startGameButton = document.querySelector('#StartGameBtn')
const startGameUI = document.querySelector('#StartGameui')
const displayUIScore = document.querySelector(`#DisplayUIScore`)

class Player{
    constructor(x, y, radius, color){
        this.x = x
        this.y = y
        this.radius = radius
        this.color = color
        //this keyword refers to a new object
    }

    draw(){
    c.beginPath()
    c.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false)
    c.fillStyle = this.color
    c.fill()
    }
}
class Projectile{
    constructor(x, y, radius, color, velocity){
        this.x = x
        this.y = y
        this.radius = radius
        this.color = color
        this.velocity = velocity
    }

    draw(){
    c.beginPath()
    c.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false)
    c.fillStyle = this.color
    c.fill()
    }

    update(){
        this.draw()
        this.x = this.x + this.velocity.x
        this.y = this.y + this.velocity.y
    }
}

class Enemy{
    constructor(x, y, radius, color, velocity){
        this.x = x
        this.y = y
        this.radius = radius
        this.color = color
        this.velocity = velocity
    }

    draw(){
    c.beginPath()
    c.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false)
    c.fillStyle = this.color
    c.fill()
    }

    update(){
        this.draw()
        this.x = this.x + this.velocity.x
        this.y = this.y + this.velocity.y
    }
}

const friction = 0.98
class Particle{
    constructor(x, y, radius, color, velocity){
        this.x = x
        this.y = y
        this.radius = radius
        this.color = color
        this.velocity = velocity
        this.alpha = 1
    }

    draw(){
        c.save()
        c.globalAlpha = this.alpha
        c.beginPath()
        c.arc(this.x, this.y, this.radius, 0, Math.PI * 2, false)
        c.fillStyle = this.color
        c.fill()
        c.restore()
    }

    update(){
        this.draw()
        this.velocity.x *= friction
        this.velocity.y *= friction
        this.x = this.x + this.velocity.x
        this.y = this.y + this.velocity.y
        this.alpha -= 0.01
    }
}

const x =canvas.width / 2
const y =canvas.height / 2

let player = new Player(x, y, 10, 'white')

let projectiles = []

let enemies = []

let particles = []

function init(){
    player = new Player(x, y, 10, 'white')
    projectiles = []
    enemies = []
    particles = []
    score = 0
    scoreEl.innerHTML = score
    displayUIScore.innerHTML = score
}
let enemySpawnDelay = 4000;

function SpawnEnemies(){
    setInterval(() => {

        const radius = Math.random() * (30 - 10) + 10 // randome vals between 5 and 30
        let x
        let y
        if(Math.random() < 0.5){
            x = Math.random() < 0.5 ? 0 - radius : canvas.width + radius // spanw player left side or right side outside of the screen canvas
            y = Math.random() * canvas.height
        }
        else{
            x = Math.random() * canvas.width
            y = Math.random() < 0.5 ? 0 - radius : canvas.height + radius
        }
    
        const color = `hsl(${Math.random() *360}, 50%, 50%)`

        const angle = Math.atan2(
        canvas.height/2 - y,
        canvas.width/2 - x)
        const velocity = {
            x: Math.cos(angle),
            y: Math.sin(angle)
        }

        enemies.push(new Enemy(x, y, radius, color, velocity))
        //console.log(enemies.length)

    }, enemySpawnDelay)
}

let animationId
let score = 0

function animate(){

    //value of what frame is one
    animationId = requestAnimationFrame(animate)
    c.fillStyle = 'rgba(0,0,0,0.1)'
    //update canvas
    c.fillRect(0, 0, canvas.width, canvas.height)
    player.draw()

    particles.forEach((particle, particleIndex) => {
        if(particle.alpha <=0){
            particles.splice(particleIndex, 1)
        }
        else{
            particle.update()
        }
        
    })

    projectiles.forEach((projectile, proIndex) => {
        projectile.update()

        //delete projectiles if go off screen
        if(projectile.x + projectile.radius < 0 || 
            projectile.x - projectile.radius > canvas.width ||
            projectile.y + projectile.radius < 0 ||
            projectile.y - projectile.radius > canvas.height
            ){
            setTimeout(() => {
                    projectiles.splice(proIndex, 1)
                    //console.log("projectile delted")
                }, 0)
        }
    })

    enemies.forEach((enemy, index) =>{
        enemy.update()
        //delete enemy element if out of bounds
        if(enemy.x + enemy.radius < 0 || 
            enemy.x - enemy.radius > canvas.width ||
            enemy.y + enemy.radius < 0 ||
            enemy.y - enemy.radius > canvas.height
            ){
            setTimeout(() => {
                    enemies.splice(index, 1)
                    //console.log(enemies.length)
                }, 0)
        }

        //player - enemy collision detection
        const playerDist = Math.hypot(player.x - enemy.x,
                player.y - enemy.y)
        
        //end game if enemy touches the player
        if (playerDist - enemy.radius < 1){
            cancelAnimationFrame(animationId) // stop game on this specific id
            startGameUI.style.display = 'flex'
            displayUIScore.innerHTML = score
        }

        //disrtance b/w projectiles and enemies
        projectiles.forEach((projectile, projectileIndex) => {
            const dist = Math.hypot(projectile.x - enemy.x,
                projectile.y - enemy.y
            )
            //projectil touches the enemy
            if(dist - enemy.radius - projectile.radius < 1){
                
                //create explosion
                for(let i = 0; i < enemy.radius * 2; i++){
                    particles.push(new Particle(
                        projectile.x,
                        projectile.y,
                        Math.random() * 2,
                        enemy.color,
                        {
                            x: (Math.random() - 0.5) * (Math.random() * 5),
                            y: (Math.random() - 0.5) * (Math.random() * 5)
                        }
                    ))
                }

                if (enemy.radius - 8 > 8){

                    //increase score
                    score += 100
                    scoreEl.innerHTML = score


                    gsap.to(enemy, {
                        radius: enemy.radius - 8
                    })

                    setTimeout(() => {
                    projectiles.splice(projectileIndex, 1)
                    }, 0)
                }
                else{
                    //remove from scene altogether give additional score
                    score += 250
                    scoreEl.innerHTML = score
                    //setTimeout is used beacuse it jitters without that , browser is trying to render deleted elemet a neat little trick
                    setTimeout(() => {
                    enemies.splice(index, 1)
                    //console.log(enemies.length)
                    projectiles.splice(projectileIndex, 1)
                    }, 0)
                }
                
                
            }
        })
    })
}

addEventListener('click', (event) => {
    const angle = Math.atan2(
        event.clientY - canvas.height/2,
        event.clientX - canvas.width/2)
    const velocity = {
        x: Math.cos(angle) * 3,
        y: Math.sin(angle) * 3
    }

    projectiles.push(
        new Projectile(
        canvas.width / 2,
        canvas.height / 2,
        5,
        'white',
        velocity
        )
    )    
   
})



StartGameBtn.addEventListener('click', () =>{
    init();
    animate();
    SpawnEnemies();
    startGameUI.style.display = 'none'
})

