import discord
from discord.ext import commands
from discord import app_commands
import asyncio

# ==========================================
# 1. CONFIGURATION DU BOT & INTENTS (CRUCIAL)
# ==========================================
intents = discord.Intents.default()
intents.message_content = True  # Pour lire le contenu des DM et commandes
intents.members = True          # Obligatoire pour l'arrivée et le départ des membres

bot = commands.Bot(command_prefix="!", intents=intents, help_command=None)

# Remplir ici avec TES IDS pour que le bot fonctionne bien
ID_SALON_ARRIVEE = 123456789012345678    # Remplace par l'ID de ton salon d'arrivée
ID_SALON_DEPART = 123456789012345678     # Remplace par l'ID de ton salon de départ
ID_TON_COMPTE_DISCORD = 123456789012345678 # Ton ID Discord (pour recevoir les réponses aux DM)

# ==========================================
# 2. ÉVÉNEMENTS AUTOMATIQUES (ARRIVÉE / DÉPART)
# ==========================================

@bot.event
async def on_member_join(member):
    """Déclenché automatiquement quand un utilisateur rejoint le serveur"""
    channel = bot.get_channel(ID_SALON_ARRIVEE)
    if channel:
        embed = discord.Embed(
            title="🧠 Un nouveau Visionnaire arrive !",
            description=f"Bienvenue {member.mention} au sein du Vandenreich !",
            color=discord.Color.purple()
        )
        embed.set_thumbnail(url=member.display_avatar.url)
        embed.add_field(name="Membres totaux", value=f"`{member.guild.member_count}`", inline=True)
        embed.set_footer(text="Ore wa Stern Ritter, 'The Visionary' da.")
        await channel.send(embed=embed)

@bot.event
async def on_member_remove(member):
    """Déclenché automatiquement quand un utilisateur quitte le serveur"""
    channel = bot.get_channel(ID_SALON_DEPART)
    if channel:
        embed = discord.Embed(
            title="🩸 Perte de puissance spirituelle...",
            description=f"**{member.name}** a quitté le serveur ou son enveloppe corporelle a cédé.",
            color=discord.Color.red()
        )
        embed.set_thumbnail(url=member.display_avatar.url)
        embed.set_footer(text="Le destin l'a écrasé.")
        await channel.send(embed=embed)

# ==========================================
# 3. SYSTÈME DE MESSAGE PRIVÉ (DM) BIDIRECTIONNEL
# ==========================================

@bot.tree.command(name="dm", description="Envoyer un message privé à un utilisateur via le bot")
@app_commands.describe(utilisateur="L'utilisateur à qui envoyer le DM", message="Le texte à lui envoyer")
async def dm_slash(interaction: discord.Interaction, utilisateur: discord.User, message: str):
    """Permet d'envoyer un DM via une commande /"""
    try:
        # Envoie le message en privé à la cible
        await utilisateur.send(f"💬 **Message reçu du Stern Ritter V :**\n{message}")
        await interaction.response.send_message(f"✅ Le message a bien été envoyé en privé à **{utilisateur.name}**.", ephemeral=True)
    except discord.Forbidden:
        await interaction.response.send_message(f"❌ Impossible d'envoyer un DM à **{utilisateur.name}** (ses messages privés sont fermés).", ephemeral=True)
    except Exception as e:
        await interaction.response.send_message(f"❌ Erreur lors de l'envoi : {e}", ephemeral=True)

@bot.event
async def on_message(message):
    """Détecte si quelqu'un répond au bot en DM pour te transférer sa réponse"""
    # Si le message vient du bot lui-même, on l'ignore
    if message.author == bot.user:
        return

    # Si le message est reçu dans un salon Privé (DM) avec le bot
    if isinstance(message.channel, discord.DMChannel):
        owner = bot.get_user(ID_TON_COMPTE_DISCORD)
        if owner:
            embed = discord.Embed(
                title=f"📩 Nouvelle réponse de {message.author.name}",
                description=message.content,
                color=discord.Color.blue()
            )
            embed.set_footer(text=f"ID Utilisateur : {message.author.id}")
            # Le bot t'envoie la réponse de la personne directement dans tes DM à toi
            await owner.send(embed=embed)
            
    # Ligne obligatoire pour que les autres commandes classiques fonctionnent si besoin
    await bot.process_commands(message)

# ==========================================
# 4. CONFIGURATION DE DÉMARRAGE & COMMANDES ANIME
# ==========================================

@bot.event
async def on_ready():
    print("=" * 50)
    print(f"🤖 SYSTEM : En ligne sous le nom : {bot.user.name}")
    print("=" * 50)
    
    # Synchronisation des commandes slash (/)
    try:
        synced = await bot.tree.sync()
        print(f"✅ SYNCHRONISATION : {len(synced)} commandes / prêtes à l'emploi.")
    except Exception as e:
        print(f"❌ SYNCHRONISATION : Échec : {e}")

    # Chargement de l'avatar animé
    try:
        with open("gremmy.gif", "rb") as image_file:
            await bot.user.edit(avatar=image_file.read())
        print("📸 AVATAR : Mis à jour.")
    except FileNotFoundError:
        print("⚠️ AVATAR : Fichier 'gremmy.gif' manquant.")

    bot.loop.create_task(status_animation_loop())

async def status_animation_loop():
    await bot.wait_until_ready()
    status_messages = [
        "Ore wa Stern Ritter, 'The Visionary' da 🧠",
        "𝘚𝘩𝘪𝘯𝘪𝘵𝘢𝘪 𝘯𝘰 𝘬𝘢 ? ⚔️",
        "I am the Stern Ritter 'V' 🩸"
    ]
    while not bot.is_closed():
        for text in status_messages:
            try:
                await bot.change_presence(activity=discord.CustomActivity(name=text))
            except Exception as e:
                print(f"⚠️ STATUT : {e}")
            await asyncio.sleep(12)

@bot.tree.command(name="gremmy", description="Affiche le profil de Gremmy")
async def gremmy_slash(interaction: discord.Interaction):
    embed = discord.Embed(title="🧠 Gremmy — The Visionary", description="*Imagination is absolute.*", color=discord.Color.purple())
    embed.add_field(name="Quote", value="`Ore wa Stern Ritter, 'The Visionary' da. Shinitai no ka ?`")
    await interaction.response.send_message(embed=embed)

@bot.tree.command(name="ichigo", description="Affiche le profil d'Ichigo")
async def ichigo_slash(interaction: discord.Interaction):
    embed = discord.Embed(title="🍓 Ichigo — Shinigami Daikō", description="*I will crush fate.*", color=discord.Color.orange())
    embed.add_field(name="Quote", value="`If fate is a millstone, I will crush it. Bankai!`")
    await interaction.response.send_message(embed=embed)

# ==========================================
# 5. CODE DE COMMENCEMENT
# ==========================================
TOKEN = "TON_TOKEN_SECRET_ICI"

if __name__ == "__main__":
    bot.run(TOKEN, reconnect=True)
    
