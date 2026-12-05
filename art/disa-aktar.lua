-- Writes every layer's cels of an .aseprite file as JSON, for svg-yap.mjs.
-- aseprite -b --script-param in=kardan-adam.aseprite --script-param out=kardan-adam.json --script disa-aktar.lua
local spr = app.open(app.params["in"])
local out = io.open(app.params["out"], "w")
local pal = spr.palettes[1]

local function hex(px)
  local r, g, b, a
  if spr.colorMode == ColorMode.INDEXED then
    local c = pal:getColor(px)
    r, g, b, a = c.red, c.green, c.blue, c.alpha
    if px == spr.transparentColor then a = 0 end
  else
    r, g, b, a = app.pixelColor.rgbaR(px), app.pixelColor.rgbaG(px), app.pixelColor.rgbaB(px), app.pixelColor.rgbaA(px)
  end
  if a < 128 then return nil end
  return string.format("%02X%02X%02X", r, g, b)
end

local function layers(list, acc)
  for _, layer in ipairs(list) do
    if layer.isGroup then layers(layer.layers, acc) else table.insert(acc, layer) end
  end
  return acc
end

out:write(string.format('{"w":%d,"h":%d,"frames":%d,"layers":[', spr.width, spr.height, #spr.frames))
for li, layer in ipairs(layers(spr.layers, {})) do
  if li > 1 then out:write(",") end
  out:write(string.format('{"name":%q,"visible":%s,"cels":[', layer.name, tostring(layer.isVisible)))
  for fi = 1, #spr.frames do
    if fi > 1 then out:write(",") end
    out:write("[")
    local cel = layer:cel(fi)
    local first = true
    if cel then
      local img, pos = cel.image, cel.position
      for y = 0, img.height - 1 do
        for x = 0, img.width - 1 do
          local h = hex(img:getPixel(x, y))
          if h then
            if not first then out:write(",") end
            first = false
            out:write(string.format('[%d,%d,"%s"]', x + pos.x, y + pos.y, h))
          end
        end
      end
    end
    out:write("]")
  end
  out:write("]}")
end
out:write("]}")
out:close()
